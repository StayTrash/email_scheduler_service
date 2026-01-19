"use client";

import { useEffect, useState } from "react";

type EmailItem = {
  id: string;
  email: string;
  subject: string;
  status: string;
  scheduledAt: string;
  sentAt?: string | null;
};

type EmailListProps = {
  status: "scheduled" | "sent";
};

const fetch_json = async <T,>(input: string): Promise<T> => {
  const response = await fetch(input, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Failed to load emails");
  }
  return (await response.json()) as T;
};

const format_time = (value?: string | null) => {
  if (!value) {
    return "Pending";
  }
  const date = new Date(value);
  return date.toLocaleString();
};

export const EmailList = ({ status }: EmailListProps) => {
  const [emails, setEmails] = useState<EmailItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const load_emails = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";
        const data = await fetch_json<EmailItem[]>(`${baseUrl}/api/emails?status=${status}`);
        setEmails(data);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to load emails";
        setErrorMessage(message);
      } finally {
        setLoading(false);
      }
    };

    load_emails();
  }, [status]);

  if (loading) {
    return <div className="text-sm text-slate-500">Loading emails...</div>;
  }

  if (errorMessage) {
    return <div className="text-sm text-slate-500">{errorMessage}</div>;
  }

  if (emails.length === 0) {
    return <div className="text-sm text-slate-500">No {status} emails yet.</div>;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {emails.map((email) => (
        <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-slate-200 px-5 py-4 last:border-b-0" key={email.id}>
          <div className="flex flex-col gap-1 text-sm">
            <div className="text-xs text-slate-500">To: {email.email}</div>
            <div className="font-medium">{email.subject}</div>
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-amber-50 px-2 py-1 text-xs text-amber-800">
              {status === "scheduled" ? "Scheduled" : "Sent"} · {format_time(email.sentAt ?? email.scheduledAt)}
            </div>
          </div>
          <div>☆</div>
        </div>
      ))}
    </div>
  );
};
