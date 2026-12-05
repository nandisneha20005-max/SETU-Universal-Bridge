import { NextResponse } from "next/server";
import { MEDICAL_SAMPLES } from "@/data/medicalSamples";
import {
  extractMedicalImage,
  extractMedicalText,
  getGeminiServerStatus,
  MedicalImageAnalysisError,
} from "@/lib/ai/geminiClient";
import type {
  MedicalAnalyzeRequest,
  MedicalAnalyzeResponse,
  MedicalImageAnalyzeResponse,
} from "@/lib/ai/types";
import type { Language } from "@/types/bridge";

const MAX_TEXT_REQUEST_BYTES = 48_000;
const MAX_TEXT_LENGTH = 10_000;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_REQUEST_BYTES = MAX_IMAGE_BYTES + 64 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

const DEMO_NOTICE: Record<Language, string> = {
  en: "Demo Mode active: returning fictional sample data.",
  bn: "ডেমো মোড সক্রিয়: কাল্পনিক নমুনা প্রদর্শিত হচ্ছে।",
  hi: "डेमो मोड सक्रिय: काल्पनिक नमूना डेटा दिखाया जा रहा है।",
};

class RequestTooLargeError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseLanguage(value: unknown): Language | null {
  if (value === "en" || value === "bn" || value === "hi") return value;
  return null;
}

function invalidRequest(status: number, error: string) {
  return NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

async function readBoundedBody(request: Request, maximumBytes: number): Promise<Uint8Array> {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing request body");

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maximumBytes) throw new RequestTooLargeError();
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

function contentLengthExceeds(request: Request, maximumBytes: number): boolean {
  const value = request.headers.get("content-length");
  if (value === null) return false;
  const length = Number(value);
  return !Number.isSafeInteger(length) || length < 0 || length > maximumBytes;
}

function imageSignatureMatches(bytes: Uint8Array, mimeType: string): boolean {
  if (mimeType === "image/jpeg") {
    if (
      bytes.length < 12 ||
      bytes[0] !== 0xff ||
      bytes[1] !== 0xd8 ||
      bytes[bytes.length - 2] !== 0xff ||
      bytes[bytes.length - 1] !== 0xd9
    ) {
      return false;
    }

    let offset = 2;
    let hasFrame = false;
    let hasScan = false;
    while (offset < bytes.length - 2) {
      if (bytes[offset] !== 0xff) return false;
      while (offset < bytes.length && bytes[offset] === 0xff) offset += 1;
      const marker = bytes[offset];
      offset += 1;
      if (marker === 0xda) {
        hasScan = true;
        break;
      }
      if (
        marker === 0xd8 ||
        marker === 0xd9 ||
        (marker >= 0xd0 && marker <= 0xd7) ||
        marker === 0x01
      ) {
        continue;
      }
      if (offset + 2 > bytes.length) return false;
      const segmentLength = (bytes[offset] << 8) | bytes[offset + 1];
      if (segmentLength < 2 || offset + segmentLength > bytes.length) return false;
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
        if (segmentLength < 8) return false;
        const height = (bytes[offset + 3] << 8) | bytes[offset + 4];
        const width = (bytes[offset + 5] << 8) | bytes[offset + 6];
        if (width === 0 || height === 0) return false;
        hasFrame = true;
      }
      offset += segmentLength;
    }
    return hasFrame && hasScan;
  }
  if (mimeType === "image/png") {
    if (
      bytes.length < 45 ||
      bytes[0] !== 0x89 ||
      bytes[1] !== 0x50 ||
      bytes[2] !== 0x4e ||
      bytes[3] !== 0x47 ||
      bytes[4] !== 0x0d ||
      bytes[5] !== 0x0a ||
      bytes[6] !== 0x1a ||
      bytes[7] !== 0x0a
    ) {
      return false;
    }

    let offset = 8;
    let hasHeader = false;
    let hasImageData = false;
    while (offset + 12 <= bytes.length) {
      const chunkLength =
        ((bytes[offset] << 24) |
          (bytes[offset + 1] << 16) |
          (bytes[offset + 2] << 8) |
          bytes[offset + 3]) >>>
        0;
      const chunkType = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
      const chunkEnd = offset + 12 + chunkLength;
      if (chunkEnd > bytes.length) return false;
      if (offset === 8) {
        if (chunkType !== "IHDR" || chunkLength !== 13) return false;
        const width =
          ((bytes[offset + 8] << 24) |
            (bytes[offset + 9] << 16) |
            (bytes[offset + 10] << 8) |
            bytes[offset + 11]) >>>
          0;
        const height =
          ((bytes[offset + 12] << 24) |
            (bytes[offset + 13] << 16) |
            (bytes[offset + 14] << 8) |
            bytes[offset + 15]) >>>
          0;
        if (width === 0 || height === 0) return false;
        hasHeader = true;
      }
      if (chunkType === "IDAT" && chunkLength > 0) hasImageData = true;
      offset = chunkEnd;
      if (chunkType === "IEND") {
        return chunkLength === 0 && hasHeader && hasImageData && offset === bytes.length;
      }
    }
    return false;
  }
  if (mimeType === "image/webp") {
    if (
      bytes.length < 20 ||
      String.fromCharCode(...bytes.subarray(0, 4)) !== "RIFF" ||
      String.fromCharCode(...bytes.subarray(8, 12)) !== "WEBP"
    ) {
      return false;
    }
    const riffLength =
      bytes[4] | (bytes[5] << 8) | (bytes[6] << 16) | (bytes[7] << 24);
    const firstChunkLength =
      bytes[16] | (bytes[17] << 8) | (bytes[18] << 16) | (bytes[19] << 24);
    return (
      riffLength === bytes.length - 8 &&
      firstChunkLength > 0 &&
      firstChunkLength <= bytes.length - 20 &&
      ["VP8 ", "VP8L", "VP8X"].includes(
        String.fromCharCode(...bytes.subarray(12, 16))
      )
    );
  }
  return false;
}

async function analyzeImageRequest(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!/^multipart\/form-data\s*;/i.test(contentType)) {
    return invalidRequest(400, "invalidImageRequest");
  }
  if (contentLengthExceeds(request, MAX_IMAGE_REQUEST_BYTES)) {
    return invalidRequest(413, "imageTooLarge");
  }

  let formData: FormData;
  try {
    const body = await readBoundedBody(request, MAX_IMAGE_REQUEST_BYTES);
    const bodyBuffer = new ArrayBuffer(body.byteLength);
    new Uint8Array(bodyBuffer).set(body);
    formData = await new Response(bodyBuffer, {
      headers: { "content-type": contentType },
    }).formData();
  } catch (error) {
    return invalidRequest(
      error instanceof RequestTooLargeError ? 413 : 400,
      error instanceof RequestTooLargeError ? "imageTooLarge" : "invalidImageRequest"
    );
  }

  const keys = Array.from(formData.keys());
  if (
    keys.length !== 2 ||
    keys.filter((key) => key === "image").length !== 1 ||
    keys.filter((key) => key === "language").length !== 1
  ) {
    return invalidRequest(400, "invalidImageRequest");
  }

  const language = parseLanguage(formData.get("language"));
  const uploadedImage = formData.get("image");
  if (!language) return invalidRequest(400, "invalidLanguage");
  if (typeof File === "undefined" || !(uploadedImage instanceof File)) {
    return invalidRequest(400, "missingImage");
  }
  if (uploadedImage.size === 0) return invalidRequest(400, "invalidImage");
  if (uploadedImage.size > MAX_IMAGE_BYTES) return invalidRequest(413, "imageTooLarge");
  if (!(IMAGE_TYPES as readonly string[]).includes(uploadedImage.type)) {
    return invalidRequest(415, "unsupportedImageType");
  }

  let imageBytes: Uint8Array;
  try {
    imageBytes = new Uint8Array(await uploadedImage.arrayBuffer());
  } catch {
    return invalidRequest(400, "invalidImage");
  }
  if (!imageSignatureMatches(imageBytes, uploadedImage.type)) {
    return invalidRequest(400, "invalidImage");
  }

  const status = getGeminiServerStatus();
  if (status.demoMode) {
    return invalidRequest(503, "imageAnalysisUnavailableInDemo");
  }
  if (!status.liveInferenceEnabled) {
    return invalidRequest(503, "imageAnalysisUnavailable");
  }

  try {
    const extraction = await extractMedicalImage(
      imageBytes,
      uploadedImage.type as (typeof IMAGE_TYPES)[number],
      language
    );
    const response: MedicalImageAnalyzeResponse = {
      mode: "live",
      module: "medical",
      inputType: "image",
      language,
      data: extraction.data,
      notice: extraction.notice,
    };

    return NextResponse.json(response, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(
      "Medical image analysis failed",
      error instanceof MedicalImageAnalysisError
        ? error.issue ?? error.stage
        : "unknown"
    );
    return invalidRequest(502, "imageAnalysisFailed");
  }
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data")) {
    return analyzeImageRequest(request);
  }

  if (contentLengthExceeds(request, MAX_TEXT_REQUEST_BYTES)) {
    return invalidRequest(413, "Request is too large");
  }

  let requestBytes: Uint8Array;
  try {
    requestBytes = await readBoundedBody(request, MAX_TEXT_REQUEST_BYTES);
  } catch (error) {
    return invalidRequest(
      error instanceof RequestTooLargeError ? 413 : 400,
      error instanceof RequestTooLargeError ? "Request is too large" : "Invalid request"
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(new TextDecoder().decode(requestBytes));
  } catch {
    return invalidRequest(400, "Invalid request");
  }

  if (!isRecord(body)) return invalidRequest(400, "Invalid request");

  const language = parseLanguage(body.language);
  if (!language) return invalidRequest(400, "Invalid language");
  if (body.sampleId !== undefined && (typeof body.sampleId !== "string" || body.sampleId.length > 100)) {
    return invalidRequest(400, "Invalid sample selection");
  }
  if (body.rawText !== undefined && typeof body.rawText !== "string") {
    return invalidRequest(400, "Invalid text input");
  }
  if (typeof body.rawText === "string" && body.rawText.length > MAX_TEXT_LENGTH) {
    return invalidRequest(413, "Text is too large");
  }
  if (body.hasImagePreview !== undefined && typeof body.hasImagePreview !== "boolean") {
    return invalidRequest(400, "Invalid image preview flag");
  }

  const status = getGeminiServerStatus();

  if (status.demoMode) {
    const matchedSample =
      MEDICAL_SAMPLES.find((sample) => sample.id === body.sampleId) ?? MEDICAL_SAMPLES[0];

    const response: MedicalAnalyzeResponse = {
      mode: "demo",
      module: "medical",
      language,
      data: matchedSample,
      notice: DEMO_NOTICE[language],
    };

    return NextResponse.json(response);
  }

  if (!status.liveInferenceEnabled) {
    return invalidRequest(503, "Medical analysis is unavailable");
  }

  const medicalRequest = body as Partial<MedicalAnalyzeRequest>;
  const text = medicalRequest.rawText?.trim();
  if (!text) return invalidRequest(422, "Prescription text is required");

  try {
    const extraction = await extractMedicalText(text, language);
    const response: MedicalAnalyzeResponse = {
      mode: "live",
      module: "medical",
      language,
      data: extraction.data,
      notice: extraction.notice,
    };

    return NextResponse.json(response);
  } catch {
    console.error("Medical text analysis failed");
    return invalidRequest(502, "Medical analysis failed");
  }
}
