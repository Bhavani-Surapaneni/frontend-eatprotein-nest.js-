import React, { useState } from "react";
import { toast } from "react-toastify";
import { FiEdit2, FiPlus } from "react-icons/fi";
import { Subscriptions } from "../../../api/nutrition";
import { Btn, container, Empty, ErrorBanner, Field, HeaderButton, inputClass, Loading, Modal, page, PageHeader, RefreshButton, useLoad } from "../../../components/common/kit";

type Slot = { id: string; label: string; startTime: string; endTime: string; isActive: boolean; sortOrder?: number };

/** "06:00" + "07:00" → "6:00 AM - 7:00 AM" (a suggestion for the label). */
const fmt = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  if (Number.isNaN(h)) return "";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

/** Delivery time slots customers pick for their subscriptions. */
export default function SubscriptionTimeSlotsPage() {
  const { data, error, loading, reload } = useLoad(() => Subscriptions.timeSlots(), []);
  const [edit, setEdit] = useState<Partial<Slot> | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!edit) return;
    const time = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!edit.label?.trim()) return toast.error("Label is required");
    if (!time.test(edit.startTime ?? "") || !time.test(edit.endTime ?? "")) return toast.error("Times must be HH:MM (24-hour)");
    if ((edit.startTime ?? "") >= (edit.endTime ?? "")) return toast.error("The slot must end after it starts");
    setSaving(true);
    try {
      const body = { label: edit.label.trim(), startTime: edit.startTime!, endTime: edit.endTime!, sortOrder: edit.sortOrder ?? undefined };
      if (edit.id) await Subscriptions.updateTimeSlot(edit.id, { ...body, isActive: edit.isActive });
      else await Subscriptions.addTimeSlot(body);
      toast.success("Time slot saved");
      setEdit(null);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (s: Slot) => {
    try {
      await Subscriptions.updateTimeSlot(s.id, { isActive: !s.isActive });
      toast.success(s.isActive ? "Slot switched off" : "Slot switched on");
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not change the slot");
    }
  };

  return (
    <div className={page}>
      <div className={container}>
        <PageHeader
          title="Delivery Time Slots"
          subtitle="Switched-off slots stay on existing subscriptions but cannot be picked for new ones"
          actions={
            <>
              <RefreshButton onClick={reload} loading={loading} />
              <HeaderButton primary onClick={() => setEdit({ label: "", startTime: "", endTime: "", isActive: true })}>
                <FiPlus /> Add Slot
              </HeaderButton>
            </>
          }
        />
        <div className="bg-white rounded-xl shadow-sm p-6">
          {error && <ErrorBanner error={error} onRetry={reload} />}
          {loading && !data ? (
            <Loading />
          ) : !data?.length ? (
            <Empty>No time slots yet.</Empty>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Label</th>
                  <th className="px-4 py-3 text-left">From</th>
                  <th className="px-4 py-3 text-left">To</th>
                  <th className="px-4 py-3 text-left">Available</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.map((s: Slot) => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{s.label}</td>
                    <td className="px-4 py-3">{s.startTime}</td>
                    <td className="px-4 py-3">{s.endTime}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggle(s)}
                        className="relative inline-flex h-6 w-11 items-center rounded-full"
                        style={{ backgroundColor: s.isActive ? "#10b981" : "#ef4444" }}
                        aria-label={s.isActive ? "Switch off" : "Switch on"}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${s.isActive ? "translate-x-6" : "translate-x-1"}`} />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setEdit(s)} className="text-emerald-700" aria-label="Edit">
                        <FiEdit2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal
        open={!!edit}
        title={edit?.id ? "Edit Time Slot" : "Add Time Slot"}
        onClose={() => setEdit(null)}
        footer={
          <>
            <Btn variant="secondary" onClick={() => setEdit(null)}>
              Cancel
            </Btn>
            <Btn disabled={saving} onClick={save}>
              {saving ? "Saving…" : "Save"}
            </Btn>
          </>
        }
      >
        {edit && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="From">
                <input
                  type="time"
                  className={inputClass}
                  value={edit.startTime ?? ""}
                  onChange={(e) => {
                    const startTime = e.target.value;
                    setEdit({ ...edit, startTime, label: edit.label || (edit.endTime ? `${fmt(startTime)} - ${fmt(edit.endTime)}` : "") });
                  }}
                />
              </Field>
              <Field label="To">
                <input
                  type="time"
                  className={inputClass}
                  value={edit.endTime ?? ""}
                  onChange={(e) => {
                    const endTime = e.target.value;
                    setEdit({ ...edit, endTime, label: edit.label || (edit.startTime ? `${fmt(edit.startTime)} - ${fmt(endTime)}` : "") });
                  }}
                />
              </Field>
            </div>
            <Field label="Label (shown to customers)">
              <input className={inputClass} maxLength={50} value={edit.label ?? ""} onChange={(e) => setEdit({ ...edit, label: e.target.value })} />
            </Field>
            <Field label="Order in the list">
              <input type="number" min={0} className={inputClass} value={edit.sortOrder ?? ""} onChange={(e) => setEdit({ ...edit, sortOrder: e.target.value === "" ? undefined : Number(e.target.value) })} />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  );
}
