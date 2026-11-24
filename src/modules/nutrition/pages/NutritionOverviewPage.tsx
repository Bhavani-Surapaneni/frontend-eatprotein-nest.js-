import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiCpu, FiPlay, FiSquare } from "react-icons/fi";
import { Nutrition, GRADE_LABELS, STATUS_LABELS, type Status } from "../../../api/nutrition";
import { Badge, Btn, Card, container, ErrorBanner, HeaderButton, Loading, page, PageHeader, RefreshButton, StatCard, useLoad } from "../../../components/common/kit";

const GRADE_COLORS: Record<string, string> = {
  EXCELLENT: "#1E8E3E",
  VERY_GOOD: "#5BB450",
  GOOD: "#9CC43B",
  MODERATE: "#F4A100",
  LIMIT: "#E2522A",
  UNRATED: "#9CA3AF",
};

/** Bar list: label, count and share of the total. */
function Bars({ data, labels, colors, onPick }: { data: Record<string, number>; labels?: Record<string, string>; colors?: Record<string, string>; onPick?: (k: string) => void }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0) || 1;
  return (
    <div className="space-y-3">
      {Object.entries(data).map(([k, v]) => (
        <div key={k} onClick={onPick ? () => onPick(k) : undefined} className={onPick ? "cursor-pointer" : ""}>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-700">{labels?.[k] ?? k.replace(/_/g, " ").toLowerCase()}</span>
            <span className="font-medium text-gray-900">{v.toLocaleString("en-IN")}</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${(v / total) * 100}%`, background: colors?.[k] ?? "#10b981" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Catalogue auto-fill job: progress, start, cancel. Polls while it runs. */
function AutoFillBatch() {
  const [batch, setBatch] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [limit, setLimit] = useState("50");

  const refresh = () => Nutrition.batch().then(setBatch).catch(() => undefined);
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    if (!batch?.running) return;
    const t = setInterval(refresh, 3000);
    return () => clearInterval(t);
  }, [batch?.running]);

  const act = async (fn: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await fn();
      toast.success(done);
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const pct = batch?.total ? Math.round((batch.processed / batch.total) * 100) : 0;
  return (
    <Card
      title="Auto-fill from food databases"
      actions={
        batch?.running ? (
          <Btn small variant="danger" disabled={busy} onClick={() => act(Nutrition.cancelBatch, "Auto-fill stopped")}>
            <span className="flex items-center gap-1">
              <FiSquare /> Stop
            </span>
          </Btn>
        ) : (
          <div className="flex items-center gap-2">
            <input className="w-20 px-2 py-1 border border-gray-300 rounded-lg text-sm" value={limit} onChange={(e) => setLimit(e.target.value.replace(/\D/g, ""))} aria-label="Products to fill" />
            <Btn small disabled={busy} onClick={() => act(() => Nutrition.startBatch(Number(limit) || undefined), "Auto-fill started")}>
              <span className="flex items-center gap-1">
                <FiPlay /> Start
              </span>
            </Btn>
          </div>
        )
      }
    >
      <p className="text-sm text-gray-600 mb-4">
        Looks products without nutrition up in Open Food Facts, USDA and FatSecret. Strong matches are saved; weaker ones wait in the worklist.
      </p>
      {batch ? (
        <>
          <div className="flex justify-between text-sm mb-1">
            <span>{batch.running ? `Running${batch.current ? `: ${batch.current}` : ""}` : batch.finishedAt ? "Last run finished" : "Not run yet"}</span>
            <span>
              {batch.processed}/{batch.total}
            </span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
            <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div>
              <span className="text-gray-500">Saved</span>
              <div className="font-semibold">{batch.applied}</div>
            </div>
            <div>
              <span className="text-gray-500">To review</span>
              <div className="font-semibold">{batch.suggested}</div>
            </div>
            <div>
              <span className="text-gray-500">No match</span>
              <div className="font-semibold">{batch.noMatch}</div>
            </div>
            <div>
              <span className="text-gray-500">Errors</span>
              <div className="font-semibold">{batch.errors}</div>
            </div>
          </div>
          {batch.warnings?.length > 0 && <p className="mt-3 text-xs text-amber-700">{batch.warnings.join(" · ")}</p>}
        </>
      ) : (
        <Loading />
      )}
    </Card>
  );
}

export default function NutritionOverviewPage() {
  const navigate = useNavigate();
  const { data: s, error, loading, reload } = useLoad(() => Nutrition.summary(), []);
  const [rescoring, setRescoring] = useState(false);

  const rescore = async () => {
    setRescoring(true);
    try {
      const r: any = await Nutrition.rescore();
      toast.success(`Re-scored ${r?.rescored ?? r?.updated ?? "all"} products`);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Rescore failed");
    } finally {
      setRescoring(false);
    }
  };

  return (
    <div className={page}>
      <div className={container}>
        <PageHeader
          title="Nutrition Intelligence"
          subtitle={s ? `Health scoring ${s.scoreVersion} across the product catalogue` : "Health scores and data quality across the product catalogue"}
          actions={
            <>
              <RefreshButton onClick={reload} loading={loading} />
              <HeaderButton onClick={rescore} disabled={rescoring}>
                <FiCpu className={rescoring ? "animate-spin" : ""} /> {rescoring ? "Re-scoring…" : "Re-score catalogue"}
              </HeaderButton>
              <HeaderButton primary onClick={() => navigate("/nutrition/worklist")}>
                Open worklist
              </HeaderButton>
            </>
          }
        />

        {error && <ErrorBanner error={error} onRetry={reload} />}
        {!s && loading && <Loading />}

        {s && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard label="Products" value={s.products.total.toLocaleString("en-IN")} note="In the catalogue" />
              <StatCard label="With nutrition" value={s.products.withNutrition.toLocaleString("en-IN")} note={`${((s.products.withNutrition / (s.products.total || 1)) * 100).toFixed(1)}% coverage`} color="blue" />
              <StatCard label="Graded" value={s.products.rated.toLocaleString("en-IN")} note={`${s.products.unrated} without enough data to grade`} color="purple" />
              <StatCard label="Data completeness" value={`${s.completeness.average}%`} note={`${s.completeness.complete} complete · ${s.completeness.partial} partial`} color="amber" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <Card title="Data status" actions={<span className="text-xs text-gray-500">Click a row to open it in the worklist</span>}>
                <Bars data={s.status} labels={STATUS_LABELS as Record<string, string>} onPick={(k) => navigate(`/nutrition/worklist?status=${k as Status}`)} />
              </Card>
              <Card title="Health grades">
                <Bars data={s.grades} labels={GRADE_LABELS} colors={GRADE_COLORS} />
              </Card>
              <Card title="Confidence">
                <Bars data={s.confidence} colors={{ HIGH: "#1E8E3E", MEDIUM: "#F4A100", LOW: "#E2522A" }} />
              </Card>
              <Card title="Where the data came from">
                {s.sources && Object.keys(s.sources).length ? <Bars data={s.sources} /> : <p className="text-sm text-gray-500">No sources yet.</p>}
                {s.verification && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {Object.entries(s.verification).map(([k, v]) => (
                      <Badge key={k} color="blue">
                        {k.replace(/_/g, " ").toLowerCase()}: {String(v)}
                      </Badge>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            <AutoFillBatch />
          </>
        )}
      </div>
    </div>
  );
}
