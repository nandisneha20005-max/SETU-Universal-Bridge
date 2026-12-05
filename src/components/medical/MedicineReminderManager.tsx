"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  MEDICINE_REMINDER_STORAGE_KEY,
  readMedicineReminderData,
  recordMedicineReminderAlert,
  updateMedicineReminderData,
  type MedicineReminder,
  type MedicineReminderData,
  type MedicineReminderHistoryEntry,
} from "@/lib/storage/localHealthStore";
import { useLanguage } from "@/components/shared/LanguageProvider";

interface ReminderFormValues {
  medicineName: string;
  strength: string;
  prescribedDose: string;
  times: string[];
  daysOfWeek: number[];
}

interface DueReminder {
  reminder: MedicineReminder;
  occurrenceKey: string;
  scheduledAt: Date;
  isMissed: boolean;
  alertCycleKey: string;
}

const EMPTY_FORM: ReminderFormValues = {
  medicineName: "",
  strength: "",
  prescribedDose: "",
  times: [""],
  daysOfWeek: [],
};
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const MAX_TIMES = 4;
const NOTIFICATION_PROMPT_KEY = "setu-reminder-notification-asked";
const SNOOZE_OPTIONS = [5, 10, 15, 30] as const;
const LOCALE_BY_LANGUAGE = { en: "en-US", bn: "bn-BD", hi: "hi-IN" } as const;

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getLatestUserAction(
  history: MedicineReminderHistoryEntry[],
  occurrenceKey: string
): MedicineReminderHistoryEntry | undefined {
  for (let index = history.length - 1; index >= 0; index -= 1) {
    const entry = history[index];
    if (
      entry.occurrenceKey === occurrenceKey &&
      entry.action !== "alerted"
    ) {
      return entry;
    }
  }
  return undefined;
}

function getDueReminders(data: MedicineReminderData, now: Date): DueReminder[] {
  const todayKey = getLocalDateKey(now);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
  const due: DueReminder[] = [];

  for (let offset = 0; offset < 7; offset += 1) {
    const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset);
    const dayKey = getLocalDateKey(day);

    for (const reminder of data.reminders) {
      if (!reminder.isActive || !reminder.daysOfWeek.includes(day.getDay())) continue;

      for (const time of reminder.times) {
        const [hour, minute] = time.split(":").map(Number);
        const scheduledAt = new Date(
          day.getFullYear(),
          day.getMonth(),
          day.getDate(),
          hour,
          minute
        );
        if (scheduledAt.getTime() < Date.parse(reminder.scheduleStartedAt)) continue;
        if (scheduledAt.getTime() > now.getTime()) continue;

        const occurrenceKey = `${reminder.id}|${dayKey}|${time}`;
        const latestAction = getLatestUserAction(data.history, occurrenceKey);
        if (latestAction?.action === "taken" || latestAction?.action === "skipped") {
          continue;
        }
        if (
          latestAction?.action === "snoozed" &&
          latestAction.snoozedUntil &&
          Date.parse(latestAction.snoozedUntil) > now.getTime()
        ) {
          continue;
        }

        due.push({
          reminder,
          occurrenceKey,
          scheduledAt,
          isMissed: dayKey !== todayKey,
          alertCycleKey: `${occurrenceKey}|${latestAction?.id ?? "initial"}`,
        });
      }
    }
  }

  return due.sort((left, right) => left.scheduledAt.getTime() - right.scheduledAt.getTime());
}

function sameDueList(left: DueReminder[], right: DueReminder[]): boolean {
  return (
    left.length === right.length &&
    left.every(
      (item, index) =>
        item.occurrenceKey === right[index].occurrenceKey &&
        item.alertCycleKey === right[index].alertCycleKey
    )
  );
}

function formatTime(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(date);
}

function makeHistoryEntry(
  reminder: MedicineReminder,
  due: DueReminder,
  action: MedicineReminderHistoryEntry["action"],
  snoozedUntil?: Date
): MedicineReminderHistoryEntry {
  const entry: MedicineReminderHistoryEntry = {
    id: createId(),
    reminderId: reminder.id,
    medicineName: reminder.medicineName,
    occurrenceKey: due.occurrenceKey,
    scheduledAt: due.scheduledAt.toISOString(),
    action,
    recordedAt: new Date().toISOString(),
  };
  if (action === "alerted") entry.alertCycleKey = due.alertCycleKey;
  if (action === "snoozed" && snoozedUntil) {
    entry.snoozedUntil = snoozedUntil.toISOString();
  }
  return entry;
}

function playTone(context: AudioContext): void {
  const startAt = context.currentTime;
  [660, 880].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = startAt + index * 0.22;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.17);
  });
}

export function MedicineReminderManager() {
  const { language, t } = useLanguage();
  const copy = t.medical.reminders;
  const locale = LOCALE_BY_LANGUAGE[language];
  const [data, setData] = useState<MedicineReminderData | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ReminderFormValues>(EMPTY_FORM);
  const [isReviewing, setIsReviewing] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [formError, setFormError] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [dueReminders, setDueReminders] = useState<DueReminder[]>([]);
  const [snoozeMinutes, setSnoozeMinutes] = useState<(typeof SNOOZE_OPTIONS)[number]>(10);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [soundMessage, setSoundMessage] = useState<"disabled" | "enabled" | "unsupported" | "failed">("disabled");
  const [notificationState, setNotificationState] = useState<
    "default" | "granted" | "denied" | "unsupported" | "asked"
  >("default");
  const audioContextRef = useRef<AudioContext | null>(null);
  const syncingRef = useRef(false);

  const dayOptions = useMemo(
    () => WEEKDAY_ORDER.map((day, index) => ({ day, label: copy.dayNames[index] })),
    [copy.dayNames]
  );

  useEffect(() => {
    try {
      setData(readMedicineReminderData());
      setStorageError(false);
    } catch {
      setStorageError(true);
    } finally {
      setIsLoaded(true);
    }

    if (typeof Notification === "undefined") {
      setNotificationState("unsupported");
    } else {
      try {
        const asked = window.localStorage.getItem(NOTIFICATION_PROMPT_KEY) === "1";
        const permission = Notification.permission;
        setNotificationState(permission === "default" && asked ? "asked" : permission);
      } catch {
        setNotificationState(Notification.permission);
      }
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== MEDICINE_REMINDER_STORAGE_KEY) return;
      try {
        setData(readMedicineReminderData());
        setStorageError(false);
      } catch {
        setStorageError(true);
      } finally {
        setIsLoaded(true);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const refreshDueReminders = useCallback(async () => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    try {
      let current = readMedicineReminderData();
      const now = new Date();
      const candidates = getDueReminders(current, now);
      let newAlertAdded = false;

      for (const due of candidates) {
        const alreadyAlerted = current.history.some(
          (entry) =>
            entry.action === "alerted" &&
            entry.occurrenceKey === due.occurrenceKey &&
            entry.alertCycleKey === due.alertCycleKey
        );
        if (alreadyAlerted) continue;

        const result = await recordMedicineReminderAlert(
          makeHistoryEntry(due.reminder, due, "alerted")
        );
        current = result.data;
        newAlertAdded ||= result.added;
      }

      setData(current);
      setStorageError(false);
      const updatedDue = getDueReminders(current, new Date());
      setDueReminders((previous) =>
        sameDueList(previous, updatedDue) ? previous : updatedDue
      );

      if (newAlertAdded) {
        if (soundEnabled && audioContextRef.current) {
          try {
            if (audioContextRef.current.state === "suspended") {
              await audioContextRef.current.resume();
            }
            playTone(audioContextRef.current);
          } catch {
            setSoundMessage("failed");
          }
        }
        if (notificationState === "granted" && typeof Notification !== "undefined") {
          try {
            new Notification(copy.genericNotificationTitle, {
              body: copy.genericNotificationBody,
              tag: `setu-reminder-alert-${getLocalDateKey(now)}`,
            });
          } catch {
            setNotice(copy.notificationFailure);
          }
        }
      }
    } catch {
      setStorageError(true);
    } finally {
      syncingRef.current = false;
    }
  }, [
    copy.genericNotificationBody,
    copy.genericNotificationTitle,
    copy.notificationFailure,
    notificationState,
    soundEnabled,
  ]);

  useEffect(() => {
    if (!isLoaded || storageError) return;
    void refreshDueReminders();
    const intervalId = window.setInterval(() => void refreshDueReminders(), 30_000);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") void refreshDueReminders();
    };
    window.addEventListener("focus", handleVisibility);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleVisibility);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [isLoaded, refreshDueReminders, storageError]);

  useEffect(
    () => () => {
      void audioContextRef.current?.close();
    },
    []
  );

  const updateForm = (update: Partial<ReminderFormValues>) => {
    setForm((current) => ({ ...current, ...update }));
    setIsReviewing(false);
    setConsentChecked(false);
    setFormError(false);
  };

  const openNewReminder = () => {
    if ((data?.reminders.length ?? 0) >= 20) {
      setNotice(copy.maxReached);
      return;
    }
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(false);
    setConsentChecked(false);
    setIsReviewing(false);
    setEditorOpen(true);
    setNotice("");
  };

  const openEditReminder = (reminder: MedicineReminder) => {
    setEditingId(reminder.id);
    setForm({
      medicineName: reminder.medicineName,
      strength: reminder.strength,
      prescribedDose: reminder.prescribedDose,
      times: [...reminder.times],
      daysOfWeek: [...reminder.daysOfWeek],
    });
    setFormError(false);
    setConsentChecked(false);
    setIsReviewing(false);
    setEditorOpen(true);
    setNotice("");
  };

  const handleReview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const valid =
      form.medicineName.trim().length > 0 &&
      form.medicineName.length <= 160 &&
      form.prescribedDose.trim().length > 0 &&
      form.prescribedDose.length <= 160 &&
      form.strength.length <= 80 &&
      form.times.length > 0 &&
      form.times.length <= MAX_TIMES &&
      form.times.every((time) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) &&
      new Set(form.times).size === form.times.length &&
      form.daysOfWeek.length > 0;
    setFormError(!valid);
    if (valid) setIsReviewing(true);
  };

  const saveReminder = async () => {
    if (!consentChecked || busy) return;
    setBusy(true);
    setNotice("");
    try {
      const id = editingId ?? createId();
      const updated = await updateMedicineReminderData((current) => {
        const existing = current.reminders.find((item) => item.id === id);
        const sameSchedule =
          existing !== undefined &&
          [...existing.times].sort().join(",") === [...form.times].sort().join(",") &&
          [...existing.daysOfWeek].sort((a, b) => a - b).join(",") ===
            [...form.daysOfWeek].sort((a, b) => a - b).join(",");
        const reminder: MedicineReminder = {
          id,
          medicineName: form.medicineName.trim(),
          strength: form.strength.trim(),
          prescribedDose: form.prescribedDose.trim(),
          times: form.times,
          daysOfWeek: form.daysOfWeek,
          isActive: existing?.isActive ?? true,
          scheduleStartedAt: sameSchedule
            ? existing.scheduleStartedAt
            : new Date().toISOString(),
        };
        const reminders = existing
          ? current.reminders.map((item) => (item.id === id ? reminder : item))
          : [...current.reminders, reminder];
        return { ...current, reminders };
      });
      setData(updated);
      setStorageError(false);
      setEditorOpen(false);
      setNotice(copy.actionSaved);
      void refreshDueReminders();
    } catch {
      setStorageError(true);
    } finally {
      setBusy(false);
    }
  };

  const updateReminder = async (
    reminderId: string,
    update: (reminder: MedicineReminder) => MedicineReminder
  ) => {
    setBusy(true);
    setNotice("");
    try {
      const updated = await updateMedicineReminderData((current) => ({
        ...current,
        reminders: current.reminders.map((reminder) =>
          reminder.id === reminderId ? update(reminder) : reminder
        ),
      }));
      setData(updated);
      setStorageError(false);
      setPendingDeleteId(null);
      setNotice(copy.actionSaved);
      void refreshDueReminders();
    } catch {
      setStorageError(true);
    } finally {
      setBusy(false);
    }
  };

  const deleteReminder = async (reminderId: string) => {
    setBusy(true);
    setNotice("");
    try {
      const updated = await updateMedicineReminderData((current) => ({
        ...current,
        reminders: current.reminders.filter((reminder) => reminder.id !== reminderId),
      }));
      setData(updated);
      setPendingDeleteId(null);
      setStorageError(false);
      setNotice(copy.actionSaved);
      void refreshDueReminders();
    } catch {
      setStorageError(true);
    } finally {
      setBusy(false);
    }
  };

  const handleReminderAction = async (
    due: DueReminder,
    action: "taken" | "snoozed" | "skipped"
  ) => {
    if (busy) return;
    setBusy(true);
    setNotice("");
    const snoozedUntil =
      action === "snoozed" ? new Date(Date.now() + snoozeMinutes * 60_000) : undefined;
    try {
      const entry = makeHistoryEntry(due.reminder, due, action, snoozedUntil);
      const updated = await updateMedicineReminderData((current) => ({
        ...current,
        history: [...current.history, entry].slice(-1000),
      }));
      setData(updated);
      setStorageError(false);
      setNotice(
        action === "snoozed" && snoozedUntil
          ? `${copy.snoozedUntil} ${formatTime(snoozedUntil, locale)}. ${copy.actionSaved}`
          : copy.actionSaved
      );
      void refreshDueReminders();
    } catch {
      setStorageError(true);
    } finally {
      setBusy(false);
    }
  };

  const enableSound = async () => {
    if (!("AudioContext" in window)) {
      setSoundMessage("unsupported");
      return;
    }
    try {
      const context = audioContextRef.current ?? new AudioContext();
      audioContextRef.current = context;
      if (context.state === "suspended") await context.resume();
      playTone(context);
      setSoundEnabled(true);
      setSoundMessage("enabled");
    } catch {
      setSoundMessage("failed");
    }
  };

  const requestNotifications = async () => {
    if (typeof Notification === "undefined") {
      setNotificationState("unsupported");
      return;
    }
    if (notificationState !== "default") return;

    try {
      window.localStorage.setItem(NOTIFICATION_PROMPT_KEY, "1");
    } catch {
      // Permission remains an explicit user action if browser storage is restricted.
    }
    const permissionRequest = Notification.requestPermission();
    setNotificationState("asked");
    try {
      const permission = await permissionRequest;
      setNotificationState(permission === "default" ? "asked" : permission);
    } catch {
      setNotificationState("asked");
      setNotice(copy.notificationFailure);
    }
  };

  const latestHistory = useMemo(
    () => (data?.history ?? []).filter((entry) => entry.action !== "alerted").slice(-10).reverse(),
    [data?.history]
  );

  return (
    <section
      aria-labelledby="medicine-reminders-title"
      className="card-vibrant space-y-5 border border-blue-200 bg-gradient-to-br from-white via-blue-50/40 to-cyan-50/50 p-5 sm:p-7"
    >
      <header>
        <h2 id="medicine-reminders-title" className="text-xl font-extrabold text-ink">
          {copy.title}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{copy.description}</p>
      </header>

      <div className="space-y-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
        <p>{copy.safetyNote}</p>
        <p>{copy.localOnlyNote}</p>
        <p>{copy.appOpenLimit}</p>
      </div>

      {storageError ? (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          {copy.storageError}
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">
          {notice}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
          <h3 className="font-bold text-ink">{copy.soundTitle}</h3>
          <p className="text-sm leading-relaxed text-ink-muted">{copy.soundDescription}</p>
          <button
            type="button"
            onClick={enableSound}
            className="min-h-11 rounded-xl border border-blue-300 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {soundEnabled ? copy.soundEnabled : copy.enableSound}
          </button>
          {soundMessage === "unsupported" ? <p role="status" className="text-sm">{copy.soundUnsupported}</p> : null}
          {soundMessage === "failed" ? <p role="status" className="text-sm text-rose-700">{copy.soundFailure}</p> : null}
        </div>

        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
          <h3 className="font-bold text-ink">{copy.notificationTitle}</h3>
          <p className="text-sm leading-relaxed text-ink-muted">{copy.notificationDescription}</p>
          {notificationState === "default" ? (
            <button
              type="button"
              onClick={() => void requestNotifications()}
              className="min-h-11 rounded-xl border border-blue-300 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {copy.requestNotifications}
            </button>
          ) : null}
          {notificationState === "granted" ? <p role="status" className="text-sm">{copy.notificationsEnabled}</p> : null}
          {notificationState === "denied" ? <p role="status" className="text-sm text-amber-900">{copy.notificationsDenied}</p> : null}
          {notificationState === "unsupported" ? <p role="status" className="text-sm">{copy.notificationsUnsupported}</p> : null}
          {notificationState === "asked" ? <p role="status" className="text-sm">{copy.notificationsAsked}</p> : null}
        </div>
      </div>

      {dueReminders.length > 0 ? (
        <section
          aria-labelledby="medicine-reminder-due-title"
          role="alert"
          className="space-y-4 rounded-2xl border-2 border-rose-400 bg-rose-50 p-4 sm:p-5"
        >
          <h3 id="medicine-reminder-due-title" className="text-lg font-extrabold text-rose-950">
            {copy.dueTitle}
          </h3>
          {dueReminders.map((due) => (
            <article
              key={`${due.occurrenceKey}-${due.alertCycleKey}`}
              className="space-y-3 rounded-xl border border-rose-200 bg-white p-4"
            >
              <div>
                <p className="text-base font-bold text-ink">{due.reminder.medicineName}</p>
                {due.reminder.strength ? (
                  <p className="text-sm text-ink-muted">{copy.strength}: {due.reminder.strength}</p>
                ) : null}
                <p className="text-sm text-ink-muted">{copy.dose}: {due.reminder.prescribedDose}</p>
                <p className="mt-1 text-sm font-semibold text-rose-900">
                  {due.isMissed ? `${copy.missed} · ` : ""}
                  {formatTime(due.scheduledAt, locale)}
                </p>
              </div>
              <div className="flex flex-wrap items-end gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleReminderAction(due, "taken")}
                  className="min-h-11 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:opacity-60"
                >
                  {copy.taken}
                </button>
                <div className="flex items-end gap-2">
                  <label className="grid gap-1 text-xs font-semibold text-ink">
                    {copy.snoozeInterval}
                    <select
                      value={snoozeMinutes}
                      onChange={(event) =>
                        setSnoozeMinutes(Number(event.target.value) as (typeof SNOOZE_OPTIONS)[number])
                      }
                      className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      {SNOOZE_OPTIONS.map((minutes) => (
                        <option key={minutes} value={minutes}>{minutes} {copy.minutes}</option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleReminderAction(due, "snoozed")}
                    className="min-h-11 rounded-xl border border-blue-300 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-60"
                  >
                    {copy.snooze}
                  </button>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleReminderAction(due, "skipped")}
                  className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-600 disabled:opacity-60"
                >
                  {copy.skip}
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-ink">{copy.savedListTitle}</h3>
        <button
          type="button"
          onClick={openNewReminder}
          disabled={!data || data.reminders.length >= 20 || storageError}
          className="min-h-11 rounded-xl bg-medical-gradient px-4 py-2 text-sm font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {copy.create}
        </button>
      </div>
      {data && data.reminders.length >= 20 ? <p className="text-sm text-ink-muted">{copy.maxReached}</p> : null}

      {editorOpen ? (
        <form onSubmit={handleReview} className="space-y-4 rounded-2xl border border-blue-200 bg-white p-4 sm:p-5">
          <h3 className="font-bold text-ink">{editingId ? copy.editTitle : copy.create}</h3>
          {!isReviewing ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1 text-sm font-semibold text-ink">
                  {copy.medicineName}
                  <input
                    required
                    maxLength={160}
                    value={form.medicineName}
                    onChange={(event) => updateForm({ medicineName: event.target.value })}
                    className="min-h-11 rounded-xl border border-slate-300 px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  />
                </label>
                <label className="grid gap-1 text-sm font-semibold text-ink">
                  {copy.strength}
                  <input
                    maxLength={80}
                    value={form.strength}
                    onChange={(event) => updateForm({ strength: event.target.value })}
                    className="min-h-11 rounded-xl border border-slate-300 px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  />
                </label>
              </div>
              <label className="grid gap-1 text-sm font-semibold text-ink">
                {copy.dose}
                <input
                  required
                  maxLength={160}
                  value={form.prescribedDose}
                  onChange={(event) => updateForm({ prescribedDose: event.target.value })}
                  className="min-h-11 rounded-xl border border-slate-300 px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                />
              </label>

              <fieldset className="space-y-2">
                <legend className="text-sm font-bold text-ink">{copy.times}</legend>
                {form.times.map((time, index) => (
                  <div key={`time-${index}`} className="flex items-end gap-2">
                    <label className="grid flex-1 gap-1 text-sm font-semibold text-ink">
                      {`${copy.times} ${index + 1}`}
                      <input
                        type="time"
                        required
                        value={time}
                        onChange={(event) =>
                          updateForm({
                            times: form.times.map((current, timeIndex) =>
                              timeIndex === index ? event.target.value : current
                            ),
                          })
                        }
                        className="min-h-11 rounded-xl border border-slate-300 px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      />
                    </label>
                    {form.times.length > 1 ? (
                      <button
                        type="button"
                        aria-label={`${copy.removeTime} ${index + 1}`}
                        onClick={() => updateForm({ times: form.times.filter((_, timeIndex) => timeIndex !== index) })}
                        className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        {copy.removeTime}
                      </button>
                    ) : null}
                  </div>
                ))}
                <button
                  type="button"
                  disabled={form.times.length >= MAX_TIMES}
                  onClick={() => updateForm({ times: [...form.times, ""] })}
                  className="min-h-10 rounded-xl border border-blue-300 bg-blue-50 px-3 text-sm font-bold text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-60"
                >
                  {copy.addTime}
                </button>
              </fieldset>

              <fieldset className="space-y-2">
                <legend className="text-sm font-bold text-ink">{copy.daysOfWeek}</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {dayOptions.map(({ day, label }) => (
                    <label
                      key={day}
                      className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium focus-within:ring-2 focus-within:ring-blue-600"
                    >
                      <input
                        type="checkbox"
                        checked={form.daysOfWeek.includes(day)}
                        onChange={(event) =>
                          updateForm({
                            daysOfWeek: event.target.checked
                              ? [...form.daysOfWeek, day]
                              : form.daysOfWeek.filter((selectedDay) => selectedDay !== day),
                          })
                        }
                        className="h-4 w-4 accent-blue-700"
                      />
                      {label}
                    </label>
                  ))}
                </div>
                <p className="text-xs text-ink-muted">{copy.localTimeNote}</p>
              </fieldset>

              {formError ? <p role="alert" className="text-sm font-semibold text-rose-700">{copy.formError}</p> : null}
              <div className="flex flex-wrap gap-2">
                <button type="submit" className="min-h-11 rounded-xl bg-medical-gradient px-4 py-2 text-sm font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
                  {copy.review}
                </button>
                <button type="button" onClick={() => setEditorOpen(false)} className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
                  {copy.cancel}
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <h4 className="font-bold text-amber-950">{copy.reviewTitle}</h4>
              <p className="text-sm text-amber-950">
                {form.medicineName} · {copy.dose}: {form.prescribedDose}
                {form.strength ? ` · ${copy.strength}: ${form.strength}` : ""}
              </p>
              <p className="text-sm text-amber-950">
                {form.times.map((time) => formatTime(new Date(`2000-01-01T${time}:00`), locale)).join(", ")}
                {" · "}
                {dayOptions.filter(({ day }) => form.daysOfWeek.includes(day)).map(({ label }) => label).join(", ")}
              </p>
              <label className="flex items-start gap-2 text-sm leading-relaxed text-amber-950">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(event) => setConsentChecked(event.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-blue-700"
                />
                {copy.consent}
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!consentChecked || busy}
                  onClick={() => void saveReminder()}
                  className="min-h-11 rounded-xl bg-medical-gradient px-4 py-2 text-sm font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-60"
                >
                  {copy.confirmSave}
                </button>
                <button type="button" onClick={() => { setIsReviewing(false); setConsentChecked(false); }} className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
                  {copy.edit}
                </button>
                <button type="button" onClick={() => setEditorOpen(false)} className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
                  {copy.cancel}
                </button>
              </div>
            </div>
          )}
        </form>
      ) : null}

      {data ? (
        data.reminders.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-ink-muted">
            {copy.noReminders}
          </p>
        ) : (
          <ul className="space-y-3">
            {data.reminders.map((reminder) => (
              <li key={reminder.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-ink">{reminder.medicineName}</h4>
                    {reminder.strength ? <p className="text-sm text-ink-muted">{copy.strength}: {reminder.strength}</p> : null}
                    <p className="text-sm text-ink-muted">{copy.dose}: {reminder.prescribedDose}</p>
                    <p className="mt-1 text-sm font-medium text-ink">
                      {reminder.times.map((time) => formatTime(new Date(`2000-01-01T${time}:00`), locale)).join(", ")}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {dayOptions.filter(({ day }) => reminder.daysOfWeek.includes(day)).map(({ label }) => label).join(", ")}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${reminder.isActive ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>
                    {reminder.isActive ? copy.active : copy.paused}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" disabled={busy} onClick={() => openEditReminder(reminder)} className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-60">{copy.edit}</button>
                  <button type="button" disabled={busy} onClick={() => void updateReminder(reminder.id, (item) => ({ ...item, isActive: !item.isActive }))} className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-60">{reminder.isActive ? copy.pause : copy.resume}</button>
                  <button type="button" disabled={busy} onClick={() => setPendingDeleteId(reminder.id)} className="min-h-10 rounded-lg border border-rose-300 px-3 text-sm font-semibold text-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 disabled:opacity-60">{copy.delete}</button>
                </div>
                {pendingDeleteId === reminder.id ? (
                  <div className="mt-3 space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-3">
                    <p className="text-sm text-rose-900">{copy.deletePrompt}</p>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={busy} onClick={() => void deleteReminder(reminder.id)} className="min-h-10 rounded-lg bg-rose-700 px-3 text-sm font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 disabled:opacity-60">{copy.confirmDelete}</button>
                      <button type="button" onClick={() => setPendingDeleteId(null)} className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">{copy.cancel}</button>
                    </div>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )
      ) : null}

      <section aria-labelledby="medicine-reminder-history-title" className="border-t border-slate-200 pt-4">
        <h3 id="medicine-reminder-history-title" className="font-bold text-ink">{copy.historyTitle}</h3>
        {latestHistory.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">{copy.historyEmpty}</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {latestHistory.map((entry) => {
              const actionLabel =
                entry.action === "taken"
                  ? copy.actionTaken
                  : entry.action === "snoozed"
                    ? copy.actionSnoozed
                    : copy.actionSkipped;
              return (
                <li key={entry.id} className="text-sm text-ink-muted">
                  {entry.medicineName} — {actionLabel} —{" "}
                  <time dateTime={entry.recordedAt}>
                    {new Intl.DateTimeFormat(locale, { dateStyle: "short", timeStyle: "short" }).format(new Date(entry.recordedAt))}
                  </time>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </section>
  );
}
