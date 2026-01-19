"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export const LoginForm = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handle_google_login = async () => {
    setIsLoading(true);
    try {
      await signIn("google", { callbackUrl: "/dashboard" });
    } catch (error) {
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-6">
      <div className="w-full max-w-sm rounded-xl bg-white px-8 py-10 text-center shadow-md">
        <h2 className="mb-6 text-2xl font-bold text-slate-900">Login</h2>
        <button
          onClick={handle_google_login}
          disabled={isLoading}
          className="mb-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#e8f8ed] text-slate-800 text-sm font-medium disabled:opacity-50"
        >
          <span className="text-base font-bold">G</span>
          {isLoading ? "Signing in..." : "Login with Google"}
        </button>
        <div className="mb-6 flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-slate-200" />
          <span>or sign up through email</span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>
        <input
          className="mb-4 w-full rounded-lg border-0 bg-[#f0f0f0] px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
          placeholder="Email ID"
          type="email"
        />
        <input
          className="mb-6 w-full rounded-lg border-0 bg-[#f0f0f0] px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
          placeholder="Password"
          type="password"
        />
        <button
          onClick={() => router.push("/dashboard")}
          className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#28a745] text-base font-bold text-white"
        >
          Login
        </button>
      </div>
    </div>
  );
};
