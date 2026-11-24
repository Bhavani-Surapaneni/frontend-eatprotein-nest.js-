import React, { useState } from "react";
import { toast } from "react-toastify";
import { useAppSelector } from "../store/hooks";
import { selectAuth } from "../store/slices/authSlice";
import { api } from "../api/client";
import { Btn, Card, container, Field, inputClass, page, PageHeader } from "../components/common/kit";

/** The signed-in user's details and password change (User/updatePassword). */
export default function ProfilePage() {
  const { profile } = useAppSelector(selectAuth);
  const [form, setForm] = useState({ oldPassword: "", password: "", confirm: "" });
  const [saving, setSaving] = useState(false);

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.oldPassword || !form.password) return toast.error("Fill in both passwords");
    if (form.password.length < 6) return toast.error("The new password needs at least 6 characters");
    if (form.password !== form.confirm) return toast.error("The new passwords do not match");
    setSaving(true);
    try {
      await api.post("User/updatePassword", { id: profile?.id, oldPassword: form.oldPassword, password: form.password });
      toast.success("Password changed");
      setForm({ oldPassword: "", password: "", confirm: "" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not change the password");
    } finally {
      setSaving(false);
    }
  };

  const row = (label: string, value?: string) => (
    <div className="flex justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value || "—"}</span>
    </div>
  );

  return (
    <div className={page}>
      <div className={container}>
        <PageHeader title="My Profile" subtitle="Your account on the EatProtein admin panel" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Account">
            {row("Name", profile?.name)}
            {row("E-mail", profile?.email)}
            {row("Phone", profile?.phone)}
            {row("Role", profile?.role?.replace(/_/g, " "))}
            {row("User ID", profile?.id)}
          </Card>
          <Card title="Change password">
            <form onSubmit={changePassword} className="space-y-4">
              <Field label="Current password">
                <input type="password" autoComplete="current-password" className={inputClass} value={form.oldPassword} onChange={(e) => setForm({ ...form, oldPassword: e.target.value })} />
              </Field>
              <Field label="New password">
                <input type="password" autoComplete="new-password" className={inputClass} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </Field>
              <Field label="Repeat new password">
                <input type="password" autoComplete="new-password" className={inputClass} value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
              </Field>
              <div className="flex justify-end">
                <Btn type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Change password"}
                </Btn>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
