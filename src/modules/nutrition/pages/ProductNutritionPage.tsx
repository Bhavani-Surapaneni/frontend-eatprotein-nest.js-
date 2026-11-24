import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiArrowLeft, FiLink2, FiZap } from "react-icons/fi";
import { Nutrition, GRADE_LABELS } from "../../../api/nutrition";
import { Badge, Btn, Card, container, Empty, ErrorBanner, Field, inputClass, Loading, page, PageHeader, useLoad } from "../../../components/common/kit";

// Allowed values, as the API and the old admin define them.
const ALLERGENS: [string, string][] = [
  ["GLUTEN", "Gluten"], ["MILK", "Milk"], ["EGG", "Egg"], ["PEANUT", "Peanut"], ["TREE_NUT", "Tree nuts"],
  ["SOY", "Soy"], ["FISH", "Fish"], ["CRUSTACEAN", "Crustaceans"], ["SULPHITE", "Sulphite"],
];
const PROTEIN_SOURCES: [string, string][] = [
  ["", "Not set"], ["DAIRY", "Dairy"], ["EGG", "Egg"], ["MEAT_FISH", "Meat / fish"], ["SOY", "Soy"], ["LEGUME", "Pulses / legumes"],
  ["CEREAL", "Cereals / grains"], ["NUT_SEED", "Nuts / seeds"], ["MIXED_PLANT", "Mixed plant"], ["NONE", "No meaningful protein"],
];
const FOOD_CATEGORIES: [string, string][] = [
  ["", "Auto (from store category)"], ["FRUIT", "Fruit"], ["VEGETABLE", "Vegetable"], ["LEGUME", "Pulses & legumes"], ["WHOLE_GRAIN", "Whole grain / millet"],
  ["REFINED_GRAIN", "Refined grain"], ["DAIRY", "Dairy"], ["EGG", "Egg"], ["MEAT", "Meat & poultry"], ["FISH", "Fish & seafood"], ["NUT_SEED", "Nuts & seeds"],
  ["OIL_FAT", "Oil, ghee & fat"], ["BEVERAGE", "Beverage"], ["SNACK", "Snack"], ["BAKERY", "Biscuit & bakery"], ["BREAKFAST_CEREAL", "Breakfast cereal"],
  ["READY_MEAL", "Ready meal"], ["PROCESSED_MEAT", "Processed meat"], ["SWEET", "Sweet & confectionery"], ["SUPPLEMENT", "Supplement / protein powder"],
];
const PRODUCT_FORMS: [string, string][] = [["", "Auto (from store category)"], ["LOOSE", "Loose raw food"], ["FRESH_PREPARED", "Made fresh in the shop"], ["PACKAGED", "Packaged product"]];
const SOURCES: [string, string][] = [
  ["MANUAL", "Manual entry"], ["PRODUCT_LABEL", "Pack label"], ["LAB_TESTED", "Lab tested"], ["OPEN_FOOD_FACTS", "Open Food Facts"],
  ["USDA", "USDA FoodData Central"], ["FATSECRET", "FatSecret"], ["ICMR_NIN", "ICMR-NIN (IFCT)"],
];
const DIETS: [string, string][] = [["", "Auto from name"], ["VEG", "Veg"], ["EGG", "Contains egg"], ["NON_VEG", "Non-veg"]];

const MACROS: [string, string, string][] = [
  ["calories", "Energy", "kcal"], ["protein", "Protein", "g"], ["carbs", "Carbohydrates", "g"], ["fat", "Fat", "g"], ["fiber", "Fibre", "g"],
  ["sugar", "Sugars", "g"], ["addedSugar", "Added sugar", "g"], ["saturatedFat", "Saturated fat", "g"], ["transFat", "Trans fat", "g"],
  ["sodium", "Sodium", "mg"], ["cholesterol", "Cholesterol", "mg"],
];

type Form = Record<string, any>;
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const num = (v: unknown) => (v === "" || v === null || v === undefined ? null : Number(v));

function toForm(p: any, facts: any): Form {
  const f: Form = {
    basisGrams: str(p?.basisGrams ?? 100), servingGrams: str(p?.servingGrams), isBeverage: !!p?.isBeverage,
    ingredients: str(p?.ingredients), allergens: facts?.declaredAllergens ?? p?.allergens ?? [],
    extraAdditives: (facts?.extraAdditives ?? []).join(", "), novaGroup: str(p?.novaGroup),
    proteinSource: str(p?.proteinSource), foodCategory: str(p?.foodCategory), productForm: str(p?.productForm),
    dietType: str(p?.dietType), brandName: str(p?.brandName), barcode: str(p?.barcode),
    source: !p || p.source === "LEGACY_IMPORT" || p.source === "COMBO_CONTENTS" ? "MANUAL" : p.source,
    isVerified: !!p?.isVerified, micronutrients: p?.micronutrients ?? {},
    sourceRecordId: p?.sourceRecordId ?? null, matchConfidence: p?.matchConfidence ?? null,
  };
  for (const [k] of MACROS) f[k] = str(p?.[k]);
  return f;
}

/** Same body the old admin sent (PUT /nutrition/products/:id and POST /nutrition/score/preview). */
function toBody(f: Form) {
  return {
    basisGrams: num(f.basisGrams) ?? 100,
    calories: num(f.calories), protein: num(f.protein), carbs: num(f.carbs), fat: num(f.fat), fiber: num(f.fiber), sugar: num(f.sugar),
    servingGrams: num(f.servingGrams), dietType: f.dietType || null, isVerified: f.isVerified, source: f.source,
    label: {
      saturatedFat: num(f.saturatedFat), transFat: num(f.transFat), addedSugar: num(f.addedSugar), sodium: num(f.sodium), cholesterol: num(f.cholesterol),
      micronutrients: Object.fromEntries(Object.entries(f.micronutrients ?? {}).filter(([, v]) => v !== "" && v !== null).map(([k, v]) => [k, Number(v)])),
      ingredients: String(f.ingredients ?? "").trim() || null,
      allergens: f.allergens,
      additives: String(f.extraAdditives ?? "").split(",").map((a) => a.trim()).filter(Boolean),
      novaGroup: num(f.novaGroup), isBeverage: f.isBeverage, proteinSource: f.proteinSource || null,
      foodCategory: f.foodCategory || null, productForm: f.productForm || null,
    },
  };
}

function HealthCard({ health }: { health: any }) {
  if (!health) return <Empty>Not scored yet. Enter nutrition and save to give it a grade.</Empty>;
  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        <div className="h-16 w-16 rounded-full flex items-center justify-center text-white text-2xl font-bold" style={{ background: health.color ?? "#9CA3AF" }}>
          {health.eatProteinScore ?? "–"}
        </div>
        <div>
          <div className="font-semibold text-gray-900">{health.label ?? GRADE_LABELS[health.grade] ?? health.grade}</div>
          <div className="text-sm text-gray-600">{health.advice}</div>
          {health.confidence && <div className="text-xs text-gray-500 mt-1">Confidence: {typeof health.confidence === "object" ? health.confidence.level : health.confidence}</div>}
        </div>
      </div>
      {health.breakdown?.positives?.length > 0 && (
        <div className="mb-3">
          <div className="text-xs uppercase text-gray-500 mb-1">Helps the score</div>
          {health.breakdown.positives.map((p: any) => (
            <div key={p.code} className="text-sm text-green-700">
              +{p.points} · {p.reason}
            </div>
          ))}
        </div>
      )}
      {health.breakdown?.penalties?.length > 0 && (
        <div className="mb-3">
          <div className="text-xs uppercase text-gray-500 mb-1">Lowers the score</div>
          {health.breakdown.penalties.map((p: any) => (
            <div key={p.code} className="text-sm text-red-700">
              {p.points} · {p.reason}
            </div>
          ))}
        </div>
      )}
      {health.warnings?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {health.warnings.map((w: any, i: number) => (
            <Badge key={i} color="amber">
              {typeof w === "string" ? w : w.label ?? w.message ?? w.code}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductNutritionPage() {
  const { id = "" } = useParams();
  const { data, error, loading, reload } = useLoad(() => Nutrition.product(id), [id]);
  const sources = useLoad(() => Nutrition.sources(id).catch(() => null), [id]);
  const history = useLoad(() => Nutrition.scoreHistory(id).catch(() => null), [id]);
  const [f, setF] = useState<Form | null>(null);
  const [preview, setPreview] = useState<any>(null);
  const [busy, setBusy] = useState<"" | "save" | "preview" | "fill">("");

  useEffect(() => {
    if (data) {
      setF(toForm(data.profile, data.ingredientFacts));
      setPreview(null);
    }
  }, [data]);

  const set = (k: string, v: unknown) => setF((x) => (x ? { ...x, [k]: v } : x));
  const product = data?.product;
  const title = useMemo(() => product?.name ?? `Product ${id}`, [product, id]);

  const run = async (kind: "save" | "preview" | "fill") => {
    if (!f) return;
    setBusy(kind);
    try {
      if (kind === "preview") {
        setPreview(await Nutrition.preview(toBody(f)));
      } else if (kind === "save") {
        await Nutrition.save(id, {
          ...toBody(f),
          brandName: f.brandName || null,
          barcode: f.barcode || null,
          sourceRecordId: f.sourceRecordId ?? undefined,
          matchConfidence: f.matchConfidence ?? undefined,
          product: product ? { name: product.name, categoryId: product.categoryId, subCategoryId: product.subCategoryId ?? undefined, description: product.description ?? undefined } : undefined,
        });
        toast.success("Nutrition saved and re-scored");
        reload();
        sources.reload();
        history.reload();
      } else {
        const r: any = await Nutrition.autoFill(id, { force: true, barcode: f.barcode || undefined });
        toast[r?.status === "APPLIED" ? "success" : "info"](
          r?.status === "APPLIED" ? "Filled from a food database" : r?.note ?? "No strong match; nothing was changed",
        );
        reload();
        sources.reload();
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy("");
    }
  };

  const num = (k: string, label: string, unit: string) => (
    <Field key={k} label={`${label} (${unit})`}>
      <input type="number" step="any" className={inputClass} value={f?.[k] ?? ""} onChange={(e) => set(k, e.target.value)} />
    </Field>
  );
  const select = (k: string, label: string, options: [string, string][]) => (
    <Field label={label}>
      <select className={inputClass} value={f?.[k] ?? ""} onChange={(e) => set(k, e.target.value)}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </Field>
  );

  return (
    <div className={page}>
      <div className={container}>
        <PageHeader
          title={title}
          subtitle={`Nutrition per ${f?.basisGrams || 100} g · product #${id}`}
          actions={
            <Link to="/nutrition/worklist" className="px-4 py-2 bg-white/20 border border-white/30 text-white rounded-lg hover:bg-white/30 flex items-center gap-2">
              <FiArrowLeft /> Worklist
            </Link>
          }
        />
        {error && <ErrorBanner error={error} onRetry={reload} />}
        {!f && loading && <Loading />}

        {f && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card
                title="Nutrition facts"
                actions={
                  <Btn small variant="secondary" disabled={!!busy} onClick={() => run("fill")}>
                    <span className="flex items-center gap-1">
                      <FiZap /> {busy === "fill" ? "Looking up…" : "Auto-fill"}
                    </span>
                  </Btn>
                }
              >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  {num("basisGrams", "Values per", "g")}
                  {num("servingGrams", "Serving", "g")}
                  {select("source", "Source", SOURCES)}
                  <Field label="Verified">
                    <label className="flex items-center gap-2 mt-2 text-sm">
                      <input type="checkbox" checked={f.isVerified} onChange={(e) => set("isVerified", e.target.checked)} /> Checked against the label
                    </label>
                  </Field>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{MACROS.map(([k, l, u]) => num(k, l, u))}</div>
              </Card>

              <Card title="Classification">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  {select("dietType", "Diet", DIETS)}
                  {select("foodCategory", "Food category (scoring rules)", FOOD_CATEGORIES)}
                  {select("productForm", "How it's sold", PRODUCT_FORMS)}
                  {select("proteinSource", "Main protein source", PROTEIN_SOURCES)}
                  {select("novaGroup", "Processing (NOVA)", [["", "Not set"], ["1", "1 · Unprocessed"], ["2", "2 · Culinary ingredient"], ["3", "3 · Processed"], ["4", "4 · Ultra-processed"]])}
                  <Field label="Beverage">
                    <label className="flex items-center gap-2 mt-2 text-sm">
                      <input type="checkbox" checked={f.isBeverage} onChange={(e) => set("isBeverage", e.target.checked)} /> Score as a drink
                    </label>
                  </Field>
                  <Field label="Brand">
                    <input className={inputClass} value={f.brandName} onChange={(e) => set("brandName", e.target.value)} />
                  </Field>
                  <Field label="Barcode">
                    <input className={inputClass} value={f.barcode} onChange={(e) => set("barcode", e.target.value)} />
                  </Field>
                </div>
                <Field label="Ingredients" hint="As printed on the pack, comma separated">
                  <textarea rows={3} className={inputClass} value={f.ingredients} onChange={(e) => set("ingredients", e.target.value)} />
                </Field>
                <div className="mt-4">
                  <span className="block text-sm font-medium text-gray-700 mb-2">Allergens</span>
                  <div className="flex flex-wrap gap-3">
                    {ALLERGENS.map(([k, l]) => (
                      <label key={k} className="flex items-center gap-1 text-sm">
                        <input
                          type="checkbox"
                          checked={f.allergens.includes(k)}
                          onChange={(e) => set("allergens", e.target.checked ? [...f.allergens, k] : f.allergens.filter((a: string) => a !== k))}
                        />
                        {l}
                      </label>
                    ))}
                  </div>
                </div>
                <div className="mt-4">
                  <Field label="Other additives" hint="E-numbers or names, comma separated">
                    <input className={inputClass} value={f.extraAdditives} onChange={(e) => set("extraAdditives", e.target.value)} />
                  </Field>
                </div>
              </Card>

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
                        <span className="text-gray-600">{String(h.createdAt ?? h.scoredAt ?? "").slice(0, 10)}</span>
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
