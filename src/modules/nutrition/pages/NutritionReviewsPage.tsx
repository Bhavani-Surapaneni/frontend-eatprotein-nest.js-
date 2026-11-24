import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiCheck, FiX } from "react-icons/fi";
import { Nutrition, type WorkItem } from "../../../api/nutrition";
import { Badge, Btn, container, Empty, ErrorBanner, Field, inputClass, Loading, Modal, page, PageHeader, Pager, RefreshButton, StatCard, useLoad } from "../../../components/common/kit";
import { GradeBadge, ProductThumb } from "./NutritionWorklistPage";

const STATES = ["PENDING", "APPROVED", "REJECTED", "ALL"] as const;
const STATE_LABEL: Record<string, string> = { PENDING: "Waiting for review", APPROVED: "Approved", REJECTED: "Rejected", ALL: "All" };
const STATE_COLOR: Record<string, string> = { PENDING: "amber", APPROVED: "green", REJECTED: "red", ALL: "blue" };

/** Nutrition-expert review queue: approve or reject nutrition that came from food databases. */
export default function NutritionReviewsPage() {
  const [params, setParams] = useSearchParams();
  const review = params.get("review") ?? "PENDING";
  const source = params.get("source") ?? "";
  const pageNo = Number(params.get("page") ?? 1);
  const [decision, setDecision] = useState<{ item: WorkItem; approve: boolean } | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (patch: Record<string, string | number>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) v === "" ? next.delete(k) : next.set(k, String(v));
    if (!("page" in patch)) next.delete("page");
    setParams(next);
  };

  const { data, error, loading, reload } = useLoad(() => Nutrition.reviews({ review, source, page: pageNo, limit: 25 }), [review, source, pageNo]);

  const decide = async () => {
    if (!decision) return;
    if (!decision.approve && !note.trim()) {
      toast.error("Give a reason for rejecting.");
      return;
    }
    setSaving(true);
    try {
      if (decision.approve) await Nutrition.approve(decision.item.productId, note.trim());
      else await Nutrition.reject(decision.item.productId, note.trim());
      toast.success(decision.approve ? "Approved" : "Rejected");
      setDecision(null);
      setNote("");
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save the review");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={page}>
      <div className={container}>
        <PageHeader title="Nutrition Reviews" subtitle="Check nutrition that came from food databases before customers rely on it" actions={<RefreshButton onClick={reload} loading={loading} />} />

        {data && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {STATES.map((s) => (
              <StatCard key={s} label={STATE_LABEL[s]} value={data.counts?.[s] ?? 0} color={STATE_COLOR[s]} active={review === s} onClick={() => set({ review: s })} />
            ))}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-wrap gap-2 items-center">
          <span className="text-sm text-gray-600 mr-2">Source:</span>
          {["", ...Object.keys(data?.sourceCounts ?? {})].map((s) => (
            <button
              key={s || "all"}
              onClick={() => set({ source: s })}
              className={`px-3 py-1 rounded-full text-sm border ${source === s ? "bg-emerald-600 text-white border-emerald-600" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`}
            >
              {s ? `${s} (${data?.sourceCounts?.[s] ?? 0})` : "All"}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          {error && <ErrorBanner error={error} onRetry={reload} />}
          {loading && !data ? (
            <Loading />
          ) : data && data.items.length === 0 ? (
            <Empty>Nothing to review here.</Empty>
          ) : (
            data && (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                      <tr>
                        <th className="px-4 py-3 text-left">Product</th>
                        <th className="px-4 py-3 text-left">Category</th>
                        <th className="px-4 py-3 text-left">Grade</th>
                        <th className="px-4 py-3 text-left">Source</th>
                        <th className="px-4 py-3 text-left">Review</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {data.items.map((i) => (
                        <tr key={i.productId} className="hover:bg-gray-50 align-top">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <ProductThumb path={i.imagePath} name={i.name} />
                              <Link to={`/nutrition/products/${i.productId}`} className="font-medium text-gray-900 hover:text-emerald-700">
                                {i.name}
                              </Link>
                            </div>
                          </td>
                          <td className="px-4 py-3">{i.categoryName}</td>
                          <td className="px-4 py-3">
                            <GradeBadge grade={i.grade} color={i.color} />
                          </td>
                          <td className="px-4 py-3">
                            {i.source ?? "—"}
                            {i.matchConfidence != null && <div className="text-xs text-gray-400">{Math.round(i.matchConfidence * 100)}% match</div>}
                          </td>
                          <td className="px-4 py-3">
                            <Badge color={STATE_COLOR[i.review ?? "PENDING"]}>{STATE_LABEL[i.review ?? "PENDING"]}</Badge>
                            {i.reviewedByName && (
                              <div className="text-xs text-gray-500 mt-1">
                                by {i.reviewedByName}
                                {i.reviewedAt ? `, ${i.reviewedAt.slice(0, 10)}` : ""}
                              </div>
                            )}
                            {i.reviewNote && <div className="text-xs text-gray-600 mt-1">“{i.reviewNote}”</div>}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="flex justify-end gap-2">
                              <Link to={`/nutrition/products/${i.productId}`}>
                                <Btn small variant="secondary">Open</Btn>
                              </Link>
                              <Btn small onClick={() => setDecision({ item: i, approve: true })}>
                                <span className="flex items-center gap-1">
                                  <FiCheck /> Approve
                                </span>
                              </Btn>
                              <Btn small variant="danger" onClick={() => setDecision({ item: i, approve: false })}>
                                <span className="flex items-center gap-1">
                                  <FiX /> Reject
                                </span>
                              </Btn>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pager page={data.page} totalPages={data.totalPages} total={data.total} onPage={(p) => set({ page: p })} />
              </>
            )
          )}
        </div>
      </div>

      <Modal
        open={!!decision}
        danger={decision ? !decision.approve : false}
        title={decision?.approve ? "Approve nutrition" : "Reject nutrition"}
        onClose={() => setDecision(null)}
        footer={
          <>
            <Btn variant="secondary" onClick={() => setDecision(null)}>
              Cancel
            </Btn>
            <Btn variant={decision?.approve ? "primary" : "danger"} disabled={saving} onClick={decide}>
              {saving ? "Saving…" : decision?.approve ? "Approve" : "Reject"}
            </Btn>
          </>
        }
      >
        <p className="text-sm text-gray-700 mb-4">{decision?.item.name}</p>
        <Field label={decision?.approve ? "Note (optional)" : "Reason (required)"}>
          <textarea rows={3} className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
      </Modal>
    </div>
  );
}
