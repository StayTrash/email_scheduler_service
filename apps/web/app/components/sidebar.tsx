"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type SidebarProps = {
  activeTab: "scheduled" | "sent";
  scheduledCount: number;
  sentCount: number;
};

const get_initial = (name?: string | null) => {
  if (!name) return "U";
  return name.charAt(0).toUpperCase();
};

export const Sidebar = ({ activeTab, scheduledCount, sentCount }: SidebarProps) => {
  const { data: session } = useSession();
  const router = useRouter();

  const handle_logout = async () => {
    await signOut({ redirect: false });
    router.push("/");
  };

  const userName = session?.user?.name ?? "User";
  const userEmail = session?.user?.email ?? "user@example.com";
  const userImage = session?.user?.image;

  return (
    <aside className="flex w-64 flex-col gap-5 border-r border-slate-200 bg-white px-5 py-6">
      <div className="flex items-center gap-3">
        {userImage ? (
          <img src={userImage} alt={userName} className="h-9 w-9 rounded-full" />
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
            {get_initial(userName)}
          </div>
        )}
        <div className="flex-1">
          <div className="text-sm font-semibold">{userName}</div>
          <div className="text-xs text-slate-500">{userEmail}</div>
        </div>
        <button onClick={handle_logout} className="text-xs text-slate-400 hover:text-slate-600" type="button">
          Logout
        </button>
      </div>
      <Link className="inline-flex h-9 items-center justify-center rounded-full border border-emerald-500 text-emerald-600 text-sm font-semibold" href="/compose">
        Compose
      </Link>
      <div className="text-xs uppercase tracking-widest text-slate-400">Core</div>
      <div className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${activeTab === "scheduled" ? "bg-emerald-50 text-emerald-700" : "text-slate-700"}`}>
        <span>Scheduled</span>
        <span>{scheduledCount}</span>
      </div>
      <div className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${activeTab === "sent" ? "bg-emerald-50 text-emerald-700" : "text-slate-700"}`}>
        <span>Sent</span>
        <span>{sentCount}</span>
      </div>
    </aside>
  );
};
