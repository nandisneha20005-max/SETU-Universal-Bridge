import type { EmergencyJurisdiction } from "@/types/bridge";

export function getEmergencyContactNumber(
  jurisdiction: EmergencyJurisdiction
): string | null {
  if (jurisdiction === "IN") return "112";
  if (jurisdiction === "BD") return "999";
  return null;
}
