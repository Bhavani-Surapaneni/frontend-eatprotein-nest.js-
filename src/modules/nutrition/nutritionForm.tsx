/**
 * The nutrition form shared by the product editor and the product nutrition
 * page: allowed values, API ↔ form conversion (same bodies the old admin sent),
 * the input sections and the health-score card.
 */
import React from "react";
import { Badge, Card, Empty, Field, inputClass } from "../../components/common/kit";
import { GRADE_LABELS } from "../../api/nutrition";

export const ALLERGENS: [string, string][] = [
  ["GLUTEN", "Gluten"], ["MILK", "Milk"], ["EGG", "Egg"], ["PEANUT", "Peanut"], ["TREE_NUT", "Tree nuts"],
  ["SOY", "Soy"], ["FISH", "Fish"], ["CRUSTACEAN", "Crustaceans"], ["SULPHITE", "Sulphite"],
];
export const PROTEIN_SOURCES: [string, string][] = [
  ["", "Not set"], ["DAIRY", "Dairy"], ["EGG", "Egg"], ["MEAT_FISH", "Meat / fish"], ["SOY", "Soy"], ["LEGUME", "Pulses / legumes"],
  ["CEREAL", "Cereals / grains"], ["NUT_SEED", "Nuts / seeds"], ["MIXED_PLANT", "Mixed plant"], ["NONE", "No meaningful protein"],
];
export const FOOD_CATEGORIES: [string, string][] = [
  ["", "Auto (from store category)"], ["FRUIT", "Fruit"], ["VEGETABLE", "Vegetable"], ["LEGUME", "Pulses & legumes"], ["WHOLE_GRAIN", "Whole grain / millet"],
  ["REFINED_GRAIN", "Refined grain"], ["DAIRY", "Dairy"], ["EGG", "Egg"], ["MEAT", "Meat & poultry"], ["FISH", "Fish & seafood"], ["NUT_SEED", "Nuts & seeds"],
  ["OIL_FAT", "Oil, ghee & fat"], ["BEVERAGE", "Beverage"], ["SNACK", "Snack"], ["BAKERY", "Biscuit & bakery"], ["BREAKFAST_CEREAL", "Breakfast cereal"],
  ["READY_MEAL", "Ready meal"], ["PROCESSED_MEAT", "Processed meat"], ["SWEET", "Sweet & confectionery"], ["SUPPLEMENT", "Supplement / protein powder"],
];
export const PRODUCT_FORMS: [string, string][] = [["", "Auto (from store category)"], ["LOOSE", "Loose raw food"], ["FRESH_PREPARED", "Made fresh in the shop"], ["PACKAGED", "Packaged product"]];
export const SOURCES: [string, string][] = [
  ["MANUAL", "Manual entry"], ["PRODUCT_LABEL", "Pack label"], ["LAB_TESTED", "Lab tested"], ["OPEN_FOOD_FACTS", "Open Food Facts"],
  ["USDA", "USDA FoodData Central"], ["FATSECRET", "FatSecret"], ["ICMR_NIN", "ICMR-NIN (IFCT)"],
];
export const SOURCE_NAMES: Record<string, string> = {
  OPEN_FOOD_FACTS: "Open Food Facts", USDA: "USDA FoodData Central", FATSECRET: "FatSecret", LEGACY_IMPORT: "old admin data",
  MANUAL: "manual entry", PRODUCT_LABEL: "the pack label", LAB_TESTED: "a lab test", ICMR_NIN: "ICMR-NIN", COMBO_CONTENTS: "the combo contents",
};
export const DIETS: [string, string][] = [["", "Auto from name"], ["VEG", "Veg"], ["EGG", "Contains egg"], ["NON_VEG", "Non-veg"]];
export const MACROS: [string, string, string][] = [
  ["calories", "Energy", "kcal"], ["protein", "Protein", "g"], ["carbs", "Carbohydrates", "g"], ["fat", "Fat", "g"], ["fiber", "Fibre", "g"],
  ["sugar", "Sugars", "g"], ["addedSugar", "Added sugar", "g"], ["saturatedFat", "Saturated fat", "g"], ["transFat", "Trans fat", "g"],
  ["sodium", "Sodium", "mg"], ["cholesterol", "Cholesterol", "mg"],
];
/** Sources an admin typed or checked; automatic lookups never overwrite them. */
export const ADMIN_SOURCES = ["MANUAL", "LAB_TESTED", "PRODUCT_LABEL"];

export type NutritionForm = Record<string, any>;
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const num = (v: unknown) => (v === "" || v === null || v === undefined ? null : Number(v));

export const EMPTY_FORM: NutritionForm = {
  basisGrams: "100", servingGrams: "", isBeverage: false, ingredients: "", allergens: [], extraAdditives: "", novaGroup: "",
  proteinSource: "", foodCategory: "", productForm: "", dietType: "", brandName: "", barcode: "", source: "MANUAL",
  isVerified: false, micronutrients: {}, sourceRecordId: null, matchConfidence: null, fills: [], origin: {},
  ...Object.fromEntries(MACROS.map(([k]) => [k, ""])),
};

/** Stored profile (GET nutrition/admin/products/:id) → form. */
export function fromProfile(p: any, facts: any): NutritionForm {
  if (!p) return { ...EMPTY_FORM };
  const f: NutritionForm = {
    ...EMPTY_FORM,
    basisGrams: str(p.basisGrams ?? 100), servingGrams: str(p.servingGrams), isBeverage: !!p.isBeverage,
    ingredients: str(p.ingredients), allergens: facts?.declaredAllergens ?? p.allergens ?? [],
    extraAdditives: (facts?.extraAdditives ?? []).join(", "), novaGroup: str(p.novaGroup),
    proteinSource: str(p.proteinSource), foodCategory: str(p.foodCategory), productForm: str(p.productForm),
    dietType: str(p.dietType), brandName: str(p.brandName), barcode: str(p.barcode),
    // Edited by hand from here on (e.g. a combo no longer calculated from its contents).
    source: p.source === "LEGACY_IMPORT" || p.source === "COMBO_CONTENTS" ? "MANUAL" : p.source,
    isVerified: !!p.isVerified,
    micronutrients: Object.fromEntries(Object.entries(p.micronutrients ?? {}).map(([k, v]) => [k, str(v)])),
    sourceRecordId: p.sourceRecordId ?? null, matchConfidence: p.matchConfidence ?? null,
  };
  for (const [k] of MACROS) f[k] = str(p[k]);
  return f;
}

/** Legacy product macros (per 100 g) → form, for products without a nutrition profile yet. */
export function fromLegacy(n: { calories?: string; protein?: string; carb?: string; fat?: string } | undefined): NutritionForm {
  const v = (x?: string) => (x === undefined || x === "" || Number(x) === 0 || isNaN(Number(x)) ? "" : String(Number(x)));
  return { ...EMPTY_FORM, calories: v(n?.calories), protein: v(n?.protein), carbs: v(n?.carb), fat: v(n?.fat), source: "MANUAL" };
}

/** A lookup match (POST nutrition/admin/lookup) → form; `complete` fills its gaps from other entries. */
export function fromCandidate(form: NutritionForm, candidate: any, complete: any = null): NutritionForm {
  const v = complete?.values ?? candidate.values;
  const l = v.label ?? {};
  let fills: any[] = [];
  const origin: Record<string, { kind: string; note: string }> = {};
  if (complete) {
    const names = Object.fromEntries((complete.fills ?? []).map((f: any) => [f.candidate.recordId, SOURCE_NAMES[f.candidate.source] ?? f.candidate.source]));
    for (const [field, from] of Object.entries<any>(complete.provenance ?? {})) {
      if (from.source === "CALCULATED") origin[field] = { kind: "calc", note: complete.calculated?.[field] ?? "calculated" };
      else if (names[from.recordId]) origin[field] = { kind: "fill", note: `from ${names[from.recordId]}` };
    }
    fills = (complete.fills ?? []).map((f: any) => ({ recordId: f.candidate.recordId, confidence: f.candidate.confidence }));
  }
  return {
    ...EMPTY_FORM,
    basisGrams: "100", servingGrams: str(v.servingGrams) || form.servingGrams, isBeverage: !!l.isBeverage,
    calories: str(v.calories), protein: str(v.protein), carbs: str(v.carbs), fat: str(v.fat), fiber: str(v.fiber), sugar: str(v.sugar),
    addedSugar: str(l.addedSugar), saturatedFat: str(l.saturatedFat), transFat: str(l.transFat), sodium: str(l.sodium), cholesterol: str(l.cholesterol),
    ingredients: str(l.ingredients), allergens: l.allergens ?? [], extraAdditives: (l.additives ?? []).join(", "), novaGroup: str(l.novaGroup),
    proteinSource: str(l.proteinSource), foodCategory: str(l.foodCategory), dietType: form.dietType, productForm: form.productForm,
    barcode: form.barcode || (candidate.byBarcode ? str(v.barcode) : ""), brandName: form.brandName || (candidate.byBarcode ? str(v.brandName) : ""),
    source: candidate.source, isVerified: false,
    micronutrients: Object.fromEntries(Object.entries(l.micronutrients ?? {}).map(([k, n]) => [k, str(n)])),
    sourceRecordId: candidate.recordId, matchConfidence: candidate.confidence, fills, origin,
  };
}

/** The form after the admin edits `updates`: those fields are now the admin's own (no longer "filled"/"calculated"). */
export function withEdits(form: NutritionForm, updates: NutritionForm): NutritionForm {
  const edited = Object.keys(updates).map((k) => (k === "extraAdditives" ? "additives" : k));
  const origin = Object.fromEntries(Object.entries(form.origin ?? {}).filter(([f]) => !edited.includes(f)));
  return { ...form, ...updates, origin };
}

export const macrosValid = (f: NutritionForm) => ["calories", "protein", "carbs", "fat"].every((k) => f[k] !== "" && !isNaN(Number(f[k])));

/** Values no 100 g of food can have (more than 100 g of macros or 900 kcal) at the form's basis weight. */
export function valuesImpossible(f: NutritionForm) {
  const per = 100 / (Number(f.basisGrams) || 100);
  const macros = ((Number(f.protein) || 0) + (Number(f.carbs) || 0) + (Number(f.fat) || 0)) * per;
  return macros > 100.5 || (Number(f.calories) || 0) * per > 900;
}

/** Body for POST nutrition/score/preview. */
export function toPreviewBody(f: NutritionForm) {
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

/** Body for PUT nutrition/products/:id. */
export function toSaveBody(f: NutritionForm, product?: { name: string; categoryId: number; subCategoryId?: number; description?: string }) {
  return {
    ...toPreviewBody(f),
    brandName: f.brandName || null,
    barcode: f.barcode || null,
    sourceRecordId: f.sourceRecordId ?? undefined,
    matchConfidence: f.matchConfidence ?? undefined,
    fills: f.fills?.length ? f.fills : undefined,
    calculatedFields: Object.entries(f.origin ?? {}).filter(([, o]: any) => o.kind === "calc").map(([field]) => field),
    ...(product && { product }),
  };
}

/** Product/update macro fields (per 100 g; percentages are shares of energy). Product/update resets any it is not sent. */
export function legacyMacros(f: NutritionForm) {
  const p = Number(f.protein) || 0;
  const c = Number(f.carbs) || 0;
  const fat = Number(f.fat) || 0;
  const kcal = p * 4 + c * 4 + fat * 9 || 1;
  const pct = (v: number) => String(Math.round(v * 10) / 10);
  const scale = 100 / (Number(f.basisGrams) || 100);
  const per100 = (v: string) => (v === "" || v === undefined ? "0" : String(Math.round(Number(v) * scale * 100) / 100));
  return {
    cal_grm: per100(f.calories), cal_percent: "0",
    protein_grm: per100(f.protein), carbs_grm: per100(f.carbs), fat_grm: per100(f.fat),
    protein_percent: pct((p * 4 * 100) / kcal), carbs_percent: pct((c * 4 * 100) / kcal), fat_percent: pct((fat * 9 * 100) / kcal),
  };
}

/** Number / select / checkbox inputs bound to a form. */
function useInputs(f: NutritionForm, set: (updates: NutritionForm) => void) {
  const note = (k: string) => f.origin?.[k]?.note as string | undefined;
  const num = (k: string, label: string, unit: string) => (
    <Field key={k} label={`${label} (${unit})`} hint={note(k)}>
      <input type="number" step="any" className={`${inputClass} ${note(k) ? "bg-amber-50" : ""}`} value={f[k] ?? ""} onChange={(e) => set({ [k]: e.target.value })} />
    </Field>
  );
  const select = (k: string, label: string, options: [string, string][]) => (
    <Field label={label}>
      <select className={inputClass} value={f[k] ?? ""} onChange={(e) => set({ [k]: e.target.value })}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </Field>
  );
  const check = (k: string, label: string, text: string) => (
    <Field label={label}>
      <label className="flex items-center gap-2 mt-2 text-sm">
        <input type="checkbox" checked={!!f[k]} onChange={(e) => set({ [k]: e.target.checked })} /> {text}
      </label>
    </Field>
  );
  return { num, select, check };
}

/** "Nutrition facts" and "Classification" cards. `set` receives only the changed fields. */
export function NutritionSections({ f, set, factsActions }: { f: NutritionForm; set: (updates: NutritionForm) => void; factsActions?: React.ReactNode }) {
  const { num, select, check } = useInputs(f, set);
  return (
    <>
      <Card title="Nutrition facts" actions={factsActions}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {num("basisGrams", "Values per", "g")}
          {num("servingGrams", "Serving", "g")}
          {select("source", "Source", SOURCES)}
          {check("isVerified", "Verified", "Checked against the label")}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{MACROS.map(([k, l, u]) => num(k, l, u))}</div>
        {Object.keys(f.origin ?? {}).length > 0 && <p className="text-xs text-amber-700 mt-3">Highlighted values were filled from other entries or calculated; editing one makes it yours.</p>}
      </Card>

      <Card title="Classification">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {select("dietType", "Diet", DIETS)}
          {select("foodCategory", "Food category (scoring rules)", FOOD_CATEGORIES)}
          {select("productForm", "How it's sold", PRODUCT_FORMS)}
          {select("proteinSource", "Main protein source", PROTEIN_SOURCES)}
          {select("novaGroup", "Processing (NOVA)", [["", "Not set"], ["1", "1 · Unprocessed"], ["2", "2 · Culinary ingredient"], ["3", "3 · Processed"], ["4", "4 · Ultra-processed"]])}
          {check("isBeverage", "Beverage", "Score as a drink")}
          <Field label="Brand">
            <input className={inputClass} value={f.brandName} onChange={(e) => set({ brandName: e.target.value })} />
          </Field>
          <Field label="Barcode" hint="8–14 digits; finds the exact pack">
            <input className={inputClass} value={f.barcode} onChange={(e) => set({ barcode: e.target.value.replace(/\D/g, "") })} />
          </Field>
        </div>
        <Field label="Ingredients" hint="As printed on the pack, comma separated">
          <textarea rows={3} className={inputClass} value={f.ingredients} onChange={(e) => set({ ingredients: e.target.value })} />
        </Field>
        <div className="mt-4">
          <span className="block text-sm font-medium text-gray-700 mb-2">Allergens</span>
          <div className="flex flex-wrap gap-3">
            {ALLERGENS.map(([k, l]) => (
              <label key={k} className="flex items-center gap-1 text-sm">
                <input
                  type="checkbox"
                  checked={(f.allergens ?? []).includes(k)}
                  onChange={(e) => set({ allergens: e.target.checked ? [...(f.allergens ?? []), k] : (f.allergens ?? []).filter((a: string) => a !== k) })}
                />
                {l}
              </label>
            ))}
          </div>
        </div>
        <div className="mt-4">
          <Field label="Other additives" hint="E-numbers or names, comma separated">
            <input className={inputClass} value={f.extraAdditives} onChange={(e) => set({ extraAdditives: e.target.value })} />
          </Field>
        </div>
      </Card>
    </>
  );
}

/** Score, grade, advice and the points behind them. */
export function HealthCard({ health }: { health: any }) {
  if (!health) return <Empty>Not scored yet. Enter energy, protein, carbohydrates and fat to see the grade.</Empty>;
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
      {health.missingFacts?.length > 0 && <p className="text-xs text-amber-700 mb-2">Missing for a better grade: {health.missingFacts.join(", ")}</p>}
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
