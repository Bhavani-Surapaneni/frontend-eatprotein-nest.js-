import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiArrowLeft, FiEdit2, FiLink2, FiZap } from "react-icons/fi";
import { Nutrition, GRADE_LABELS } from "../../../api/nutrition";
import { Btn, Card, container, ErrorBanner, Loading, page, PageHeader, useLoad } from "../../../components/common/kit";
import { fromProfile, HealthCard, NutritionSections, toPreviewBody, toSaveBody, withEdits, type NutritionForm } from "../nutritionForm";

/** A product's nutrition, score, linked food-database sources and score history (reached from the worklist and reviews). */
export default function ProductNutritionPage() {
  const { id = "" } = useParams();
  const { data, error, loading, reload } = useLoad(() => Nutrition.product(id), [id]);
  const sources = useLoad(() => Nutrition.sources(id).catch(() => null), [id]);
  const history = useLoad(() => Nutrition.scoreHistory(id).catch(() => null), [id]);
  const [f, setF] = useState<NutritionForm | null>(null);
  const [preview, setPreview] = useState<any>(null);
  const [busy, setBusy] = useState<"" | "save" | "preview" | "fill">("");

  useEffect(() => {
    if (data) {
      setF(fromProfile(data.profile, data.ingredientFacts));
      setPreview(null);
    }
  }, [data]);

  const product = data?.product;

  const run = async (kind: "save" | "preview" | "fill") => {
    if (!f) return;
    setBusy(kind);
    try {
      if (kind === "preview") {
        setPreview(await Nutrition.preview(toPreviewBody(f)));
      } else if (kind === "save") {
        await Nutrition.save(
          id,
          toSaveBody(
            f,
            product ? { name: product.name, categoryId: product.categoryId, subCategoryId: product.subCategoryId ?? undefined, description: product.description ?? undefined } : undefined,
          ),
        );
        toast.success("Nutrition saved and re-scored");
        reload();
        sources.reload();
        history.reload();
      } else {
        // status: APPLIED (saved) | SUGGESTED (match to review) | NO_MATCH / NOT_FOUND; note explains it.
        const r: any = await Nutrition.autoFill(id, { force: true, barcode: f.barcode || undefined });
        toast[r?.status === "APPLIED" ? "success" : "info"](r?.status === "APPLIED" ? "Filled from a food database" : r?.note ?? "No strong match; nothing was changed");
        reload();
        sources.reload();
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className={page}>
      <div className={container}>
        <PageHeader
          title={product?.name ?? `Product ${id}`}
          subtitle={`Nutrition per ${f?.basisGrams || 100} g · product #${id}`}
          actions={
            <>
              <Link to={`/shop/products/${id}/edit`} className="px-4 py-2 bg-white/20 border border-white/30 text-white rounded-lg hover:bg-white/30 flex items-center gap-2">
                <FiEdit2 /> Edit product
              </Link>
              <Link to="/nutrition/worklist" className="px-4 py-2 bg-white/20 border border-white/30 text-white rounded-lg hover:bg-white/30 flex items-center gap-2">
                <FiArrowLeft /> Worklist
              </Link>
            </>
          }
        />
        {error && <ErrorBanner error={error} onRetry={reload} />}
        {!f && loading && <Loading />}

        {f && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <NutritionSections
                f={f}
                set={(u) => setF((x) => (x ? withEdits(x, u) : x))}
                factsActions={
                  <Btn small variant="secondary" disabled={!!busy} onClick={() => run("fill")}>
                    <span className="flex items-center gap-1">
                      <FiZap /> {busy === "fill" ? "Looking up…" : "Auto-fill"}
                    </span>
                  </Btn>
                }
              />
              <div className="flex justify-end gap-3">
                <Btn variant="secondary" disabled={!!busy} onClick={() => run("preview")}>
                  {busy === "preview" ? "Scoring…" : "Preview score"}
                </Btn>
                <Btn disabled={!!busy} onClick={() => run("save")}>
                  {busy === "save" ? "Saving…" : "Save nutrition"}
                </Btn>
              </div>
            </div>

            <div className="space-y-6">
              <Card title={preview ? "Score preview (not saved)" : "Current score"}>
                <HealthCard health={preview?.health ?? preview ?? data?.health} />
              </Card>

              <Card title="Sources">
                {!sources.data?.sources?.length ? (
                  <p className="text-sm text-gray-500">No food-database records linked.</p>
                ) : (
                  <div className="space-y-3">
                    {sources.data.sources.map((s: any) => (
                      <div key={s.recordId} className="flex items-start justify-between gap-2 text-sm">
                        <div>
                          <div className="font-medium text-gray-900">{s.name}</div>
                          <div className="text-xs text-gray-500">
                            {s.source} · {Math.round((s.confidence ?? 0) * 100)}% · {String(s.linkedAt ?? "").slice(0, 10)}
                          </div>
                        </div>
                        <button
                          className="text-xs text-red-600 hover:underline flex items-center gap-1"
                          onClick={() =>
                            Nutrition.unlinkSource(id, s.recordId)
                              .then(() => {
                                toast.success("Source unlinked");
                                sources.reload();
                                reload();
                              })
                              .catch((e) => toast.error(e.message))
                          }
                        >
                          <FiLink2 /> Unlink
                        </button>
                      </div>
                    ))}
                    {sources.data.fields?.some((x: any) => x.conflict) && (
                      <p className="text-xs text-amber-700">Sources disagree on {sources.data.fields.filter((x: any) => x.conflict).map((x: any) => x.name.toLowerCase()).join(", ")}.</p>
                    )}
                  </div>
                )}
              </Card>

              <Card title="Score history">
                {Array.isArray(history.data) && history.data.length ? (
                  <div className="space-y-2 text-sm">
                    {history.data.slice(0, 10).map((h: any, i: number) => (
                      <div key={i} className="flex justify-between">
                        <span className="text-gray-600">{String(h.createdAt ?? h.scoredAt ?? "").slice(0, 10) || h.reason}</span>
                        <span className="font-medium">
                          {h.score ?? h.eatProteinScore} · {GRADE_LABELS[h.grade] ?? h.grade}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No history yet.</p>
                )}
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
