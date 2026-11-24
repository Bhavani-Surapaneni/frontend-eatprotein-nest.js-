import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { login, selectAuth } from "../store/slices/authSlice";

/** Sign-in for admin users (User/login). */
export default function LoginPage() {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector(selectAuth);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    dispatch(login({ username: username.trim(), password }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-page-bg px-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-xl shadow-lg p-8 space-y-5">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-900">EatProtein Admin</h1>
          <p className="text-sm text-gray-500 mt-1">Sign in with your e-mail or phone number</p>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-gray-700">E-mail or phone</span>
          <input
            autoFocus
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-gray-700">Password</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </label>

        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full rounded-lg bg-emerald-600 py-2.5 text-white font-medium hover:bg-emerald-700 disabled:opacity-60"
        >
          {status === "loading" ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
