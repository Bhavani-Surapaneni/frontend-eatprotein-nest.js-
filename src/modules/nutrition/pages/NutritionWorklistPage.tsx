import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiSearch, FiZap } from "react-icons/fi";
import { Nutrition, GRADE_LABELS, STATUS_LABELS, type Status, type WorkItem } from "../../../api/nutrition";
import { imageUrl } from "../../../api/client";
import { Badge, Btn, container, Empty, ErrorBanner, inputClass, Loading, page, PageHeader, Pager, RefreshButton, StatCard, useLoad } from "../../../components/common/kit";

const STATUS_ORDER: Status[] = ["NO_DATA", "CONFLICT", "SUSPECT", "UNRATED", "REVIEW", "RATED"];
const STATUS_COLOR: Record<Status, string> = { NO_DATA: "gray", CONFLICT: "red", SUSPECT: "amber", UNRATED: "purple", REVIEW: "blue", RATED: "green" };
const FORMS: Record<string, string> = {
  PACKAGED: "Packaged",
  LOOSE_OR_FRESH: "Loose or fresh",
  LOOSE: "Loose",
  FRESH_PREPARED: "Made fresh",
  UNKNOWN: "Unknown",
};

export function GradeBadge({ grade, color }: { grade: string | null; color: string | null }) {
  if (!grade) return <span className="text-gray-400 text-sm">—</span>;
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white" style={{ background: color ?? "#9CA3AF" }}>
      {GRADE_LABELS[grade] ?? grade}
    </span>
  );
}

export function ProductThumb({ path, name }: { path: string | null; name: string }) {
  const src = imageUrl(path);
  return src ? (
    <img src={src} alt="" className="h-12 w-12 rounded-lg object-cover bg-gray-100" />
  ) : (
    <div className="h-12 w-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs">{name.slice(0, 2)}</div>
  );
}

/** What needs fixing for one row, in words. */
function problems(i: WorkItem) {
  const out: string[] = [];
  if (i.conflicts?.length) out.push(`Sources disagree on ${i.conflicts.map((c) => c.name.toLowerCase()).slice(0, 3).join(", ")}`);
  if (i.issues?.length) out.push(...i.issues.slice(0, 2));
  if (i.missingFacts?.length) out.push(`Missing ${i.missingFacts.slice(0, 3).join(", ")}`);
  return out;
}

export default function NutritionWorklistPage() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "NO_DATA";
  const categoryId = params.get("categoryId") ?? "";
  const form = params.get("form") ?? "";
  const pageNo = Number(params.get("page") ?? 1);
  const [q, setQ] = useState(params.get("q") ?? "");
  const [filling, setFilling] = useState<number | null>(null);

  const set = (patch: Record<string, string | number>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) v === "" ? next.delete(k) : next.set(k, String(v));
    if (!("page" in patch)) next.delete("page");
    setParams(next);
  };

  const { data, error, loading, reload } = useLoad(
    () => Nutrition.worklist({ status, categoryId, form, q: params.get("q") ?? "", page: pageNo, limit: 25 }),
    [status, categoryId, form, pageNo, params.get("q")],
  );

  const autoFill = async (i: WorkItem) => {
    setFilling(i.productId);
    try {
      // status: APPLIED (saved) | SUGGESTED (match to review) | NO_MATCH / NOT_FOUND; note explains it.
      const r: any = await Nutrition.autoFill(i.productId);
      const what =
        r?.status === "APPLIED" ? "Nutrition saved from a food database" : r?.status === "SUGGESTED" ? "A match was found; review it on the product" : "No good match found";
      toast[r?.status === "APPLIED" ? "success" : "info"](r?.note ? `${what}: ${r.note}` : what);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Auto-fill failed");
    } finally {
      setFilling(null);
    }
  };

  return (
    <div className={page}>
      <div className={container}>
        <PageHeader title="Nutrition Worklist" subtitle="Products whose nutrition needs work, most widely stocked first" actions={<RefreshButton onClick={reload} loading={loading} />} />

        {data && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            {STATUS_ORDER.map((s) => (
              <StatCard key={s} label={STATUS_LABELS[s]} value={(data.counts?.[s] ?? 0).toLocaleString("en-IN")} color={STATUS_COLOR[s] === "gray" ? "gray" : STATUS_COLOR[s]} active={status === s} onClick={() => set({ status: s })} />
            ))}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm p-4 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <form
            className="md:col-span-2 relative"
            onSubmit={(e) => {
              e.preventDefault();
              set({ q });
            }}
          >
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input className={`${inputClass} pl-9`} placeholder="Search products and press Enter" value={q} onChange={(e) => setQ(e.target.value)} />
          </form>
          <select className={inputClass} value={categoryId} onChange={(e) => set({ categoryId: e.target.value })}>
            <option value="">All categories</option>
            {data?.categories?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.count})
              </option>
            ))}
          </select>
          <select className={inputClass} value={form} onChange={(e) => set({ form: e.target.value })}>
            <option value="">All product forms</option>
            {Object.entries(data?.forms ?? {}).map(([k, v]) => (
              <option key={k} value={k}>
                {FORMS[k] ?? k} ({v as number})
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          {error && <ErrorBanner error={error} onRetry={reload} />}
          {loading && !data ? (
            <Loading />
          ) : data && data.items.length === 0 ? (
            <Empty>No products with this status.</Empty>
          ) : (
            data && (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                      <tr>
                        <th className="px-4 py-3 text-left">Product</th>
                        <th className="px-4 py-3 text-left">Category</th>
                        <th className="px-4 py-3 text-left">Stores</th>
                        <th className="px-4 py-3 text-left">Status</th>
                        <th className="px-4 py-3 text-left">Grade</th>
                        <th className="px-4 py-3 text-left">Source</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {data.items.map((i) => (
                        <tr key={i.productId} className="hover:bg-gray-50 align-top">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <ProductThumb path={i.imagePath} name={i.name} />
                              <div>
                                <Link to={`/nutrition/products/${i.productId}`} className="font-medium text-gray-900 hover:text-emerald-700">
                                  {i.name}
                                </Link>
                                {problems(i).map((p) => (
                                  <div key={p} className="text-xs text-amber-700">
                                    {p}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">{i.categoryName}</td>
                          <td className="px-4 py-3">{i.storeCount}</td>
                          <td className="px-4 py-3">
                            <Badge color={STATUS_COLOR[i.status]}>{STATUS_LABELS[i.status]}</Badge>
                          </td>
                          <td className="px-4 py-3">
                            <GradeBadge grade={i.grade} color={i.color} />
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {i.source ?? "—"}
                            {i.matchConfidence != null && <div className="text-xs text-gray-400">{Math.round(i.matchConfidence * 100)}% match</div>}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="flex justify-end gap-2">
                              {i.status === "NO_DATA" && (
                                <Btn small variant="secondary" disabled={filling === i.productId} onClick={() => autoFill(i)}>
                                  <span className="flex items-center gap-1">
                                    <FiZap /> {filling === i.productId ? "Looking up…" : "Auto-fill"}
                                  </span>
                                </Btn>
                              )}
                              <Link to={`/nutrition/products/${i.productId}`}>
                                <Btn small>Edit</Btn>
                              </Link>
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
    </div>
  );
}
