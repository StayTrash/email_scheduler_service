"use client";

import { useEffect, useMemo, useState } from "react";

type Sender = {
  id: string;
  name: string;
  email: string;
};

const fetch_json = async <T,>(input: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(input, init);
  if (!response.ok) {
    throw new Error("Request failed");
  }
  return (await response.json()) as T;
};

const extract_emails = (value: string) => {
  const matches = value.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g);
  return matches ? matches.map((email) => email.toLowerCase()) : [];
};

const unique_emails = (emails: string[]) => {
  return Array.from(new Set(emails));
};

export const ComposeForm = () => {
  const [senders, setSenders] = useState<Sender[]>([]);
  const [senderId, setSenderId] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [recipientsText, setRecipientsText] = useState("");
  const [recipientsFile, setRecipientsFile] = useState<File | null>(null);
  const [startTime, setStartTime] = useState("");
  const [delayBetweenSeconds, setDelayBetweenSeconds] = useState(2);
  const [hourlyLimit, setHourlyLimit] = useState(200);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const load_senders = async () => {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";
      const data = await fetch_json<Sender[]>(`${baseUrl}/api/senders`);
      setSenders(data);
      if (data.length > 0) {
        setSenderId(data[0].id);
      }
    };

    load_senders().catch(() => {
      setStatusMessage("Failed to load senders.");
    });
  }, []);

  const recipients = useMemo(() => {
    const textEmails = extract_emails(recipientsText);
    return unique_emails(textEmails);
  }, [recipientsText]);

  useEffect(() => {
    const load_file = async () => {
      if (!recipientsFile) {
        return;
      }
      const content = await recipientsFile.text();
      const fileEmails = extract_emails(content);
      setRecipientsText((prev) => unique_emails([...extract_emails(prev), ...fileEmails]).join(", "));
    };

    load_file().catch(() => {
      setStatusMessage("Failed to read file.");
    });
  }, [recipientsFile]);

  const handle_submit = async () => {
    if (!senderId || !subject || !body || recipients.length === 0 || !startTime) {
      setStatusMessage("Please fill all required fields.");
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";
      await fetch_json(`${baseUrl}/api/emails/schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId,
          subject,
          body,
          startTime: new Date(startTime).toISOString(),
          delayBetweenSeconds,
          hourlyLimit,
          recipients
        })
      });
      setStatusMessage("Schedule created successfully.");
      setRecipientsText("");
      setBody("");
      setSubject("");
    } catch {
      setStatusMessage("Failed to schedule emails.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Compose New Email</h2>
        <div className="flex items-center gap-3">
          <button className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" type="button">
            Send Later
          </button>
          <button className="inline-flex h-9 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white" type="button" onClick={handle_submit} disabled={isSubmitting}>
            {isSubmitting ? "Scheduling..." : "Schedule"}
          </button>
        </div>
      </div>
      <div className="grid gap-4">
        <div className="grid grid-cols-[140px_1fr] items-center gap-3">
          <span className="text-xs text-slate-500">From</span>
          <select className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm" value={senderId} onChange={(event) => setSenderId(event.target.value)}>
            <option value="">Select sender</option>
            {senders.map((sender) => (
              <option key={sender.id} value={sender.id}>
                {sender.email}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-[140px_1fr] items-center gap-3">
          <span className="text-xs text-slate-500">To</span>
          <input
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            placeholder="recipient@example.com"
            value={recipientsText}
            onChange={(event) => setRecipientsText(event.target.value)}
          />
        </div>
        <div className="flex items-center justify-between">
          <label className="cursor-pointer text-sm font-medium text-emerald-700">
            Upload List
            <input
              type="file"
              accept=".csv,.txt"
              onChange={(event) => setRecipientsFile(event.target.files?.[0] ?? null)}
              style={{ display: "none" }}
            />
          </label>
          <span className="text-sm text-slate-500">{recipients.length} emails detected</span>
        </div>
        <div className="grid grid-cols-[140px_1fr] items-center gap-3">
          <span className="text-xs text-slate-500">Subject</span>
          <input className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm" placeholder="Subject" value={subject} onChange={(event) => setSubject(event.target.value)} />
        </div>
        <div className="grid grid-cols-[140px_1fr] items-center gap-3">
          <span className="text-xs text-slate-500">Delay between 2 emails</span>
          <input
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            type="number"
            value={delayBetweenSeconds}
            onChange={(event) => setDelayBetweenSeconds(Number(event.target.value))}
          />
        </div>
        <div className="grid grid-cols-[140px_1fr] items-center gap-3">
          <span className="text-xs text-slate-500">Hourly Limit</span>
          <input
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            type="number"
            value={hourlyLimit}
            onChange={(event) => setHourlyLimit(Number(event.target.value))}
          />
        </div>
        <div className="grid grid-cols-[140px_1fr] items-center gap-3">
          <span className="text-xs text-slate-500">Start Time</span>
          <input className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm" type="datetime-local" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
        </div>
        <div className="grid grid-cols-[140px_1fr] items-start gap-3">
          <span className="text-xs text-slate-500">Body</span>
          <textarea className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm" rows={8} value={body} onChange={(event) => setBody(event.target.value)} />
        </div>
        <div className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-500">Formatting tools placeholder</div>
        {statusMessage ? <div className="text-sm text-slate-500">{statusMessage}</div> : null}
      </div>
    </div>
  );
};
