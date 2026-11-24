import React from "react";
import { Badge, Card, container, ErrorBanner, Loading, page, PageHeader, RefreshButton, useLoad } from "../../../components/common/kit";
import { Nutrition, GRADE_LABELS } from "../../../api/nutrition";

/** Renders any JSON value as readable nested lists (the rules object is large and varied). */
function Value({ v }: { v: unknown }) {
  if (v === null || v === undefined) return <span className="text-gray-400">—</span>;
  if (Array.isArray(v)) {
    if (v.every((x) => typeof x !== "object")) return <span>{v.join(", ")}</span>;
    return (
      <ul className="list-disc pl-5 space-y-1">
        {v.map((x, i) => (
          <li key={i}>
            <Value v={x} />
          </li>
        ))}
      </ul>
    );
  }
  if (typeof v === "object") {
    return (
      <dl className="grid grid-cols-[minmax(8rem,auto)_1fr] gap-x-4 gap-y-1">
        {Object.entries(v as Record<string, unknown>).map(([k, x]) => (
          <React.Fragment key={k}>
            <dt className="text-gray-500">{k}</dt>
            <dd className="text-gray-900">
              <Value v={x} />
            </dd>
          </React.Fragment>
        ))}
      </dl>
    );
  }
  return <span>{String(v)}</span>;
}

/** The health-score rules in force (read-only). */
export default function ScoringRulesPage() {
  const { data, error, loading, reload } = useLoad(() => Nutrition.rules(), []);
  return (
    <div className={page}>
      <div className={container}>
        <PageHeader title="Scoring Rules" subtitle={data ? `EatProtein score ${data.scoreVersion}` : "How products are graded"} actions={<RefreshButton onClick={reload} loading={loading} />} />
        {error && <ErrorBanner error={error} onRetry={reload} />}
        {loading && !data && <Loading />}
        {data && (
          <div className="space-y-6">
            {data.status && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{data.status}</div>
            )}
            {data.grades && (
              <Card title="Grades">
                <div className="flex flex-wrap gap-3">
                  {(Array.isArray(data.grades) ? data.grades : Object.entries(data.grades).map(([code, g]: any) => ({ code, ...(typeof g === "object" ? g : { min: g }) }))).map((g: any) => (
                    <Badge key={g.code ?? g.grade} style={{ background: g.color, color: g.color ? "#fff" : undefined }}>
                      {GRADE_LABELS[g.code ?? g.grade] ?? g.label ?? g.code} {g.min !== undefined ? `≥ ${g.min}` : ""}
                    </Badge>
                  ))}
                </div>
              </Card>
            )}
            {Object.entries(data)
              .filter(([k]) => !["scoreVersion", "status", "grades"].includes(k))
              .map(([k, v]) => (
                <Card key={k} title={k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}>
                  <div className="text-sm">
                    <Value v={v} />
                  </div>
                </Card>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
