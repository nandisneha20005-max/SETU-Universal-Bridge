export interface SavedMedicineReminder {
  id: string;
  label: string;
  time: string;
}

export interface SavedDoctorContact {
  id: string;
  name: string;
  phone: string;
}

export interface LocalHealthData {
  reminders: SavedMedicineReminder[];
  doctorContacts: SavedDoctorContact[];
}

export interface MedicineReminder {
  id: string;
  medicineName: string;
  strength: string;
  prescribedDose: string;
  times: string[];
  daysOfWeek: number[];
  isActive: boolean;
  scheduleStartedAt: string;
}

export type MedicineReminderAction = "alerted" | "taken" | "snoozed" | "skipped";

export interface MedicineReminderHistoryEntry {
  id: string;
  reminderId: string;
  medicineName: string;
  occurrenceKey: string;
  scheduledAt: string;
  action: MedicineReminderAction;
  recordedAt: string;
  snoozedUntil?: string;
  alertCycleKey?: string;
}

export interface MedicineReminderData {
  reminders: MedicineReminder[];
  history: MedicineReminderHistoryEntry[];
}

const STORAGE_KEY = "setu-local-health-v1";
const MAX_ENTRIES = 50;
export const MEDICINE_REMINDER_STORAGE_KEY = "setu-medicine-reminders-v1";
const MAX_MEDICINE_REMINDERS = 20;
const MAX_REMINDER_TIMES = 4;
const MAX_REMINDER_HISTORY = 1000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOnlyKeys(value: Record<string, unknown>, allowedKeys: string[]): boolean {
  return Object.keys(value).every((key) => allowedKeys.includes(key));
}

function isText(value: unknown, maximumLength: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maximumLength;
}

function isReminder(value: unknown): value is SavedMedicineReminder {
  return (
    isRecord(value) &&
    hasOnlyKeys(value, ["id", "label", "time"]) &&
    isText(value.id, 100) &&
    isText(value.label, 160) &&
    isText(value.time, 64)
  );
}

function isTime(value: unknown): value is string {
  return typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function isTimestamp(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 40 &&
    Number.isFinite(Date.parse(value))
  );
}

function isMedicineReminder(value: unknown): value is MedicineReminder {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, [
      "id",
      "medicineName",
      "strength",
      "prescribedDose",
      "times",
      "daysOfWeek",
      "isActive",
      "scheduleStartedAt",
    ]) ||
    !isText(value.id, 100) ||
    !isText(value.medicineName, 160) ||
    typeof value.strength !== "string" ||
    value.strength.length > 80 ||
    !isText(value.prescribedDose, 160) ||
    !Array.isArray(value.times) ||
    value.times.length === 0 ||
    value.times.length > MAX_REMINDER_TIMES ||
    !value.times.every(isTime) ||
    new Set(value.times).size !== value.times.length ||
    !Array.isArray(value.daysOfWeek) ||
    value.daysOfWeek.length === 0 ||
    value.daysOfWeek.length > 7 ||
    !value.daysOfWeek.every(
      (day) => Number.isInteger(day) && day >= 0 && day <= 6
    ) ||
    new Set(value.daysOfWeek).size !== value.daysOfWeek.length ||
    typeof value.isActive !== "boolean"
    || !isTimestamp(value.scheduleStartedAt)
  ) {
    return false;
  }
  return true;
}

function isMedicineReminderHistoryEntry(
  value: unknown
): value is MedicineReminderHistoryEntry {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, [
      "id",
      "reminderId",
      "medicineName",
      "occurrenceKey",
      "scheduledAt",
      "action",
      "recordedAt",
      "snoozedUntil",
      "alertCycleKey",
    ]) ||
    !isText(value.id, 100) ||
    !isText(value.reminderId, 100) ||
    !isText(value.medicineName, 160) ||
    !isText(value.occurrenceKey, 260) ||
    !isTimestamp(value.scheduledAt) ||
    !["alerted", "taken", "snoozed", "skipped"].includes(String(value.action)) ||
    !isTimestamp(value.recordedAt)
  ) {
    return false;
  }

  if (value.action === "snoozed" && !isTimestamp(value.snoozedUntil)) return false;
  if (
    value.action !== "snoozed" &&
    value.snoozedUntil !== undefined
  ) {
    return false;
  }
  if (value.action === "alerted" && !isText(value.alertCycleKey, 300)) return false;
  if (value.action !== "alerted" && value.alertCycleKey !== undefined) return false;
  return true;
}

function isMedicineReminderData(value: unknown): value is MedicineReminderData {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, ["reminders", "history"]) ||
    !Array.isArray(value.reminders) ||
    value.reminders.length > MAX_MEDICINE_REMINDERS ||
    !value.reminders.every(isMedicineReminder) ||
    !Array.isArray(value.history) ||
    value.history.length > MAX_REMINDER_HISTORY ||
    !value.history.every(isMedicineReminderHistoryEntry)
  ) {
    return false;
  }

  const reminderIds = value.reminders.map((reminder) => reminder.id);
  const historyIds = value.history.map((entry) => entry.id);
  return new Set(reminderIds).size === reminderIds.length &&
    new Set(historyIds).size === historyIds.length;
}

function isDoctorContact(value: unknown): value is SavedDoctorContact {
  return (
    isRecord(value) &&
    hasOnlyKeys(value, ["id", "name", "phone"]) &&
    isText(value.id, 100) &&
    isText(value.name, 120) &&
    isText(value.phone, 40)
  );
}

function isLocalHealthData(value: unknown): value is LocalHealthData {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, ["reminders", "doctorContacts"]) ||
    !Array.isArray(value.reminders) ||
    value.reminders.length > MAX_ENTRIES ||
    !value.reminders.every(isReminder) ||
    !Array.isArray(value.doctorContacts) ||
    value.doctorContacts.length > MAX_ENTRIES ||
    !value.doctorContacts.every(isDoctorContact)
  ) {
    return false;
  }

  const reminderIds = value.reminders.map((reminder) => reminder.id);
  const contactIds = value.doctorContacts.map((contact) => contact.id);
  return (
    new Set(reminderIds).size === reminderIds.length &&
    new Set(contactIds).size === contactIds.length
  );
}

function getLocalStorage(): Storage {
  if (typeof window === "undefined") {
    throw new Error("Local health data storage is available only in a browser.");
  }

  try {
    return window.localStorage;
  } catch {
    throw new Error("Browser local storage is unavailable.");
  }
}

/** Call save only after the user explicitly confirms storing these details on this device. */
export function readLocalHealthData(): LocalHealthData {
  const serialized = getLocalStorage().getItem(STORAGE_KEY);
  if (serialized === null) return { reminders: [], doctorContacts: [] };

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new Error("Stored local health data is unreadable; it was not changed.");
  }

  if (!isLocalHealthData(parsed)) {
    throw new Error("Stored local health data has an invalid format; it was not changed.");
  }
  return parsed;
}

export function saveLocalHealthData(data: LocalHealthData): void {
  if (!isLocalHealthData(data)) {
    throw new TypeError("Local health data does not match the supported storage format.");
  }
  getLocalStorage().setItem(STORAGE_KEY, JSON.stringify(data));
}

export function clearLocalHealthData(): void {
  getLocalStorage().removeItem(STORAGE_KEY);
}

export function readMedicineReminderData(): MedicineReminderData {
  const serialized = getLocalStorage().getItem(MEDICINE_REMINDER_STORAGE_KEY);
  if (serialized === null) return { reminders: [], history: [] };

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new Error("Stored medicine reminders are unreadable; they were not changed.");
  }

  if (!isMedicineReminderData(parsed)) {
    throw new Error("Stored medicine reminders have an invalid format; they were not changed.");
  }
  return parsed;
}

function withMedicineReminderLock<T>(operation: () => T): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks) {
    return navigator.locks.request<T>("setu-medicine-reminders", operation);
  }
  return Promise.resolve(operation());
}

/** Updates reminder data locally and serializes cross-tab writes where Web Locks are available. */
export function updateMedicineReminderData(
  update: (current: MedicineReminderData) => MedicineReminderData
): Promise<MedicineReminderData> {
  return withMedicineReminderLock(() => {
    const updated = update(readMedicineReminderData());
    if (!isMedicineReminderData(updated)) {
      throw new TypeError("Medicine reminder data does not match the supported storage format.");
    }
    getLocalStorage().setItem(MEDICINE_REMINDER_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  });
}

/** Records a single alert cycle once, preventing duplicate alarms after reload or across tabs. */
export function recordMedicineReminderAlert(
  entry: MedicineReminderHistoryEntry
): Promise<{ data: MedicineReminderData; added: boolean }> {
  if (entry.action !== "alerted") {
    return Promise.reject(new TypeError("Only alert events can use the alert recorder."));
  }

  return withMedicineReminderLock(() => {
    const current = readMedicineReminderData();
    const activeReminder = current.reminders.some(
      (reminder) => reminder.id === entry.reminderId && reminder.isActive
    );
    if (!activeReminder) return { data: current, added: false };

    const alreadyRecorded = current.history.some(
      (item) =>
        item.action === "alerted" &&
        item.occurrenceKey === entry.occurrenceKey &&
        item.alertCycleKey === entry.alertCycleKey
    );
    if (alreadyRecorded) return { data: current, added: false };

    const updated: MedicineReminderData = {
      ...current,
      history: [...current.history, entry].slice(-MAX_REMINDER_HISTORY),
    };
    if (!isMedicineReminderData(updated)) {
      throw new TypeError("Medicine reminder history does not match the supported storage format.");
    }
    getLocalStorage().setItem(MEDICINE_REMINDER_STORAGE_KEY, JSON.stringify(updated));
    return { data: updated, added: true };
  });
}
