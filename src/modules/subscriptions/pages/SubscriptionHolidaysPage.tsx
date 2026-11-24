import React, { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { Subscriptions } from "../../../api/nutrition";
import { api, list } from "../../../api/client";
import { Badge, Btn, container, Empty, ErrorBanner, Field, HeaderButton, inputClass, Loading, Modal, page, PageHeader, RefreshButton, useLoad } from "../../../components/common/kit";

const todayIst = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

/** Days with no subscription deliveries, for all stores (storeId 0) or one store. */
export default function SubscriptionHolidaysPage() {
  const { data, error, loading, reload } = useLoad(() => Subscriptions.holidays(todayIst()), []);
  const stores = useLoad(() => list<any>(api.get("Store/list")), []);
  const storeName = useMemo(() => new Map((stores.data ?? []).map((s: any) => [Number(s.id), s.name])), [stores.data]);
  const [form, setForm] = useState<{ date: string; storeId: string; reason: string } | null>(null);
  const [del, setDel] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const add = async () => {
    if (!form?.date) return toast.error("Pick a date");
    setSaving(true);
    try {
      const r: any = await Subscriptions.addHoliday({ date: form.date, storeId: Number(form.storeId) || 0, reason: form.reason.trim() });
      toast.success(`Holiday added; ${r?.deliveriesSkipped ?? 0} deliveries skipped`);
      setForm(null);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not add the holiday");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      const r: any = await Subscriptions.removeHoliday(del.id);
      toast.success(`Holiday removed; ${r?.deliveriesRestored ?? 0} deliveries restored`);
      setDel(null);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not remove");
    }
  };

  return (
    <div className={page}>
      <div className={container}>
        <PageHeader
          title="Subscription Holidays"
          subtitle="No deliveries on these days. Adding one skips that day's deliveries; removing it brings them back."
          actions={
            <>
              <RefreshButton onClick={reload} loading={loading} />
              <HeaderButton primary onClick={() => setForm({ date: "", storeId: "0", reason: "" })}>
                <FiPlus /> Add Holiday
              </HeaderButton>
            </>
          }
        />
        <div className="bg-white rounded-xl shadow-sm p-6">
          {error && <ErrorBanner error={error} onRetry={reload} />}
          {loading && !data ? (
            <Loading />
          ) : !data?.length ? (
            <Empty>No upcoming holidays.</Empty>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Applies to</th>
                  <th className="px-4 py-3 text-left">Reason</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.map((h: any) => (
                  <tr key={h.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{h.date}</td>
                    <td className="px-4 py-3">{Number(h.storeId) === 0 ? <Badge color="purple">All stores</Badge> : storeName.get(Number(h.storeId)) ?? `Store #${h.storeId}`}</td>
                    <td className="px-4 py-3">{h.reason || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setDel(h)} className="text-red-600" aria-label="Remove">
                        <FiTrash2 />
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
        open={!!form}
        title="Add Holiday"
        onClose={() => setForm(null)}
        footer={
          <>
            <Btn variant="secondary" onClick={() => setForm(null)}>
              Cancel
            </Btn>
            <Btn disabled={saving} onClick={add}>
              {saving ? "Saving…" : "Add"}
            </Btn>
          </>
        }
      >
        {form && (
          <div className="space-y-4">
            <Field label="Date">
              <input type="date" min={todayIst()} className={inputClass} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Field>
            <Field label="Store">
              <select className={inputClass} value={form.storeId} onChange={(e) => setForm({ ...form, storeId: e.target.value })}>
                <option value="0">All stores</option>
                {(stores.data ?? []).map((s: any) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Reason (shown to customers)">
              <input className={inputClass} maxLength={200} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
            </Field>
          </div>
        )}
      </Modal>

      <Modal
        open={!!del}
        danger
        title="Remove Holiday"
        onClose={() => setDel(null)}
        footer={
          <>
            <Btn variant="secondary" onClick={() => setDel(null)}>
              Cancel
            </Btn>
            <Btn variant="danger" onClick={remove}>
              Remove
            </Btn>
          </>
        }
      >
        Remove the holiday on {del?.date}? Skipped deliveries for that day are restored.
      </Modal>
    </div>
  );
}
