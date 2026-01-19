"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "../components/sidebar";
import { TopBar } from "../components/top_bar";
import { EmailList } from "../components/email_list";

type EmailItem = {
  id: string;
};

const fetch_json = async <T,>(input: string): Promise<T> => {
  const response = await fetch(input, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Failed to load counts");
  }
  return (await response.json()) as T;
};

export const DashboardClient = () => {
  const [activeTab, setActiveTab] = useState<"scheduled" | "sent">("scheduled");
  const [scheduledCount, setScheduledCount] = useState(0);
  const [sentCount, setSentCount] = useState(0);

  useEffect(() => {
    const load_counts = async () => {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";
      const scheduledItems = await fetch_json<EmailItem[]>(`${baseUrl}/api/emails?status=scheduled`);
      const sentItems = await fetch_json<EmailItem[]>(`${baseUrl}/api/emails?status=sent`);
      setScheduledCount(scheduledItems.length);
      setSentCount(sentItems.length);
    };

    load_counts().catch(() => {
      setScheduledCount(0);
      setSentCount(0);
    });
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar activeTab={activeTab} scheduledCount={scheduledCount} sentCount={sentCount} />
      <main className="flex-1 px-8 py-6">
        <TopBar />
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              className={`rounded-lg border px-4 py-2 text-sm font-medium ${activeTab === "scheduled" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-white text-slate-600"}`}
              type="button"
              onClick={() => setActiveTab("scheduled")}
            >
              Scheduled Emails
            </button>
            <button
              className={`rounded-lg border px-4 py-2 text-sm font-medium ${activeTab === "sent" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-white text-slate-600"}`}
              type="button"
              onClick={() => setActiveTab("sent")}
            >
              Sent Emails
            </button>
          </div>
          <div className="flex items-center gap-3">
            <a className="inline-flex h-9 items-center justify-center rounded-full border border-emerald-500 px-4 text-sm font-semibold text-emerald-600" href="/compose">
              Compose New Email
            </a>
          </div>
        </div>
        <EmailList status={activeTab} />
      </main>
    </div>
  );
};
