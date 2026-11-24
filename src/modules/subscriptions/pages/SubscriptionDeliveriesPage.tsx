import React, { useState } from "react";
import { toast } from "react-toastify";
import { FiPlay } from "react-icons/fi";
import { Subscriptions } from "../../../api/nutrition";
import { Badge, container, Empty, ErrorBanner, HeaderButton, inputClass, Loading, page, PageHeader, Pager, RefreshButton, StatCard, useLoad } from "../../../components/common/kit";

const STATUSES = ["SCHEDULED", "CONFIRMED", "OUT_FOR_DELIVERY", "DELIVERED", "SKIPPED", "CANCELLED", "FAILED"];
const STATUS_COLOR: Record<string, string> = {
  SCHEDULED: "blue", CONFIRMED: "purple", OUT_FOR_DELIVERY: "amber", DELIVERED: "green", SKIPPED: "gray", CANCELLED: "red", FAILED: "red",
};
const label = (s: string) => s.replace(/_/g, " ").toLowerCase().replace(/^./, (c) => c.toUpperCase());
const today = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10); // IST date
const inr = (v: number) => "₹" + (v ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

/** One day's subscription deliveries across stores, and the scheduler. */
export default function SubscriptionDeliveriesPage() {
  const [date, setDate] = useState(today());
  const [status, setStatus] = useState("");
  const [storeId, setStoreId] = useState("");
  const [pageNo, setPageNo] = useState(1);
  const [running, setRunning] = useState(false);
  const { data, error, loading, reload } = useLoad(() => Subscriptions.deliveries({ date, status, storeId, page: pageNo, limit: 50 }), [date, status, storeId, pageNo]);

  const runScheduler = async () => {
    setRunning(true);
    try {
      const r: any = await Subscriptions.runScheduler();
      if (r?.ran === false) toast.info(r?.reason ?? "The scheduler is already running");
      else
        toast.success(
          `Scheduler ran: ${r?.ordersCreated ?? 0} orders created, ${r?.deliveriesGenerated ?? 0} deliveries planned, ${r?.deliveriesFailed ?? 0} failed`,
        );
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Scheduler failed");
    } finally {
      setRunning(false);
    }
  };

  const items: any[] = data?.items ?? [];
  const stores = Array.from(new Map(items.map((i) => [String(i.store?.id), i.store?.name])).entries());

  return (
    <div className={page}>
      <div className={container}>
        <PageHeader
          title="Subscription Deliveries"
          subtitle="Daily deliveries from customer subscriptions. The scheduler also runs automatically every 10 minutes."
          actions={
            <>
              <RefreshButton onClick={reload} loading={loading} />
              <HeaderButton primary onClick={runScheduler} disabled={running}>
                <FiPlay /> {running ? "Running…" : "Run scheduler now"}
              </HeaderButton>
            </>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
          <StatCard label="Deliveries" value={data?.total ?? "…"} note={date} />
          <StatCard label="Cash to collect" value={data ? inr(data.codToCollect) : "…"} color="amber" note="Cash on delivery still open" />
          <StatCard label="Cash collected" value={data ? inr(data.codCollected) : "…"} color="blue" />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="date"
            className={inputClass}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setPageNo(1);
            }}
          />
          <select
            className={inputClass}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPageNo(1);
            }}
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {label(s)}
              </option>
            ))}
          </select>
          <select
            className={inputClass}
            value={storeId}
            onChange={(e) => {
              setStoreId(e.target.value);
              setPageNo(1);
            }}
          >
            <option value="">All stores</option>
            {stores.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          {error && <ErrorBanner error={error} onRetry={reload} />}
          {loading && !data ? (
            <Loading />
          ) : items.length === 0 ? (
            <Empty>No subscription deliveries on {date}.</Empty>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                    <tr>
                      <th className="px-4 py-3 text-left">Customer</th>
                      <th className="px-4 py-3 text-left">Store</th>
                      <th className="px-4 py-3 text-left">Slot</th>
                      <th className="px-4 py-3 text-left">Items</th>
                      <th className="px-4 py-3 text-left">Amount</th>
                      <th className="px-4 py-3 text-left">Payment</th>
                      <th className="px-4 py-3 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {items.map((d) => (
                      <tr key={d.deliveryId} className="align-top hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="font-medium text-gray-900">{d.customer?.name}</div>
                          <div className="text-xs text-gray-500">{d.customer?.phone}</div>
                          <div className="text-xs text-gray-500">{[d.address?.flatApartment, d.address?.address, d.address?.landmark].filter(Boolean).join(", ")}</div>
                        </td>
                        <td className="px-4 py-3">{d.store?.name}</td>
                        <td className="px-4 py-3">{d.timeSlot ?? "—"}</td>
                        <td className="px-4 py-3">
                          {(d.items ?? []).map((it: any, i: number) => (
                            <div key={i} className="text-xs">
                              {it.quantity} × {it.name} {it.pack ? `(${it.pack})` : ""}
                            </div>
                          ))}
                        </td>
                        <td className="px-4 py-3">{inr(d.amount)}</td>
                        <td className="px-4 py-3">
                          {d.paymentMethod}
                          <div className="text-xs text-gray-500">{d.paymentStatus && label(d.paymentStatus)}</div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge color={STATUS_COLOR[d.status] ?? "gray"}>{label(d.status)}</Badge>
                          {d.orderId && <div className="text-xs text-gray-500 mt-1">Order #{d.orderId}</div>}
                          {d.reason && <div className="text-xs text-red-600 mt-1">{d.reason}</div>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pager page={data.page} totalPages={data.totalPages} total={data.total} onPage={setPageNo} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
