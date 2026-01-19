"use client";

import { useSession } from "next-auth/react";

const get_initial = (name?: string | null) => {
  if (!name) return "U";
  return name.charAt(0).toUpperCase();
};

export const TopBar = () => {
  const { data: session } = useSession();
  const userImage = session?.user?.image;
  const userName = session?.user?.name;

  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <input className="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-sm" placeholder="Search" />
      <div className="flex items-center gap-3">
        <button className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" type="button">
          Filter
        </button>
        <button className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" type="button">
          Refresh
        </button>
        {userImage ? (
          <img src={userImage} alt={userName ?? "User"} className="h-9 w-9 rounded-full" />
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
            {get_initial(userName)}
          </div>
        )}
      </div>
    </div>
  );
};
