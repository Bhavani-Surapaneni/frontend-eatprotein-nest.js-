import React, { useEffect, useState } from "react";
import { FiLock } from "react-icons/fi";
import { useAppSelector } from "../../store/hooks";
import { selectAuth } from "../../store/slices/authSlice";
import { platformSignIn, STAFF_AUTH_EVENT, staffClaims } from "../../api/platform";

/**
 * The nutrition and subscription pages need a staff token (nutrition/auth/login).
 * It lasts NUTRITION_TOKEN_HOURS (12 h by default), while the panel's own
 * sign-in is kept until logout, and people signed in before the token existed
 * have none. Instead of an error, this asks for the password again and then
 * shows the page.
 */
export default function StaffGate({ children }: { children: React.ReactNode }) {
  const { profile } = useAppSelector(selectAuth);
  const [valid, setValid] = useState(() => !!staffClaims());
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const username = profile?.email || profile?.phone || "";

  useEffect(() => {
    const update = () => setValid(!!staffClaims());
    window.addEventListener(STAFF_AUTH_EVENT, update);
    // Notice expiry while the page stays open.
    const t = setInterval(update, 60_000);
    return () => {
      window.removeEventListener(STAFF_AUTH_EVENT, update);
      clearInterval(t);
    };
  }, []);

  if (valid) return <>{children}</>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setBusy(true);
    setError("");
    const err = await platformSignIn(username, password);
    setBusy(false);
    if (err) setError(err === "Invalid credentials" || /password/i.test(err) ? "Wrong password. Try again." : err);
    else {
      setPassword("");
      setValid(true);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-xl shadow-lg p-8 space-y-5">
        <div className="text-center">
          <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <FiLock size={22} />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Confirm your password</h2>
          <p className="text-sm text-gray-500 mt-1">Nutrition and subscription pages need a fresh sign-in every 12 hours.</p>
        </div>
        <div>
          <span className="block text-sm font-medium text-gray-700">Signed in as</span>
          <div className="mt-1 text-gray-900">{username || "—"}</div>
        </div>
        <label className="block">
          <span className="text-sm font-medium text-gray-700">Password</span>
          <input
            type="password"
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </label>
        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy || !username} className="w-full rounded-lg bg-emerald-600 py-2.5 text-white font-medium hover:bg-emerald-700 disabled:opacity-60">
          {busy ? "Checking…" : "Continue"}
        </button>
      </form>
    </div>
  );
}
