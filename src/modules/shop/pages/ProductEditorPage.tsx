/**
 * Add / edit a product with its full nutrition label and live health grade,
 * as the old admin's product editor did:
 *
 * - Nutrition is looked up automatically (Open Food Facts / USDA / FatSecret)
 *   from the name or barcode: while typing a new product's name, or on opening
 *   a product with missing or ungradable nutrition. A confident match (≥ 80 %,
 *   or the exact barcode) fills the form; other matches can be picked, and
 *   "Don't use this" puts the form back.
 * - The grade is previewed live (nutrition/score/preview) as values change.
 * - Saving writes the product (Product/update, still used by the apps) and then
 *   its nutrition (PUT nutrition/products/:id), which grades it.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiArrowLeft, FiImage, FiRotateCcw, FiSearch } from "react-icons/fi";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { fetchProducts } from "../shopSlice";
import { api, uploadFile } from "../../../api/client";
import { Categories, SubCategories } from "../../../api/catalog";
import { Nutrition, GRADE_LABELS } from "../../../api/nutrition";
import { Badge, Btn, Card, container, ErrorBanner, Field, inputClass, Loading, page, PageHeader } from "../../../components/common/kit";
import {
  ADMIN_SOURCES,
  EMPTY_FORM,
  fromCandidate,
  fromLegacy,
  fromProfile,
  HealthCard,
  legacyMacros,
  macrosValid,
  NutritionSections,
  SOURCE_NAMES,
  toPreviewBody,
  toSaveBody,
  valuesImpossible,
  withEdits,
  type NutritionForm,
} from "../../nutrition/nutritionForm";

const AUTO_FILL_CONFIDENCE = 0.8;
const isConfident = (c: any) => c && c.identity?.ok !== false && (c.byBarcode || c.confidence >= AUTO_FILL_CONFIDENCE);
const validBarcode = (b: string) => /^\d{8,14}$/.test(b);
/** What the store category says beats the database (a juice is a drink). */
const withHint = (f: NutritionForm, hint: any) =>
  hint ? { ...f, isBeverage: f.isBeverage || hint.isBeverage, foodCategory: hint.foodCategory && hint.foodCategory !== "BEVERAGE" ? hint.foodCategory : f.foodCategory } : f;

type Lookup = { state: "idle" | "busy" | "done" | "error"; filled?: any; candidates: any[]; warnings: string[]; error?: string };

function ImagePick({ label, current, file, onPick }: { label: string; current?: string; file: File | null; onPick: (f: File) => void }) {
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : current), [file, current]);
  const id = `pick-${label.replace(/\W/g, "")}`;
  return (
    <Field label={label}>
      <input
        id={id}
        type="file"
        accept="image/png,image/jpeg"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onPick(f);
        }}
      />
      <label htmlFor={id} className="flex items-center gap-3 cursor-pointer border border-dashed border-gray-300 rounded-lg p-2 hover:bg-gray-50">
        {preview ? <img src={preview} alt="" className="h-16 w-16 object-cover rounded" /> : <div className="h-16 w-16 rounded bg-gray-100 flex items-center justify-center text-gray-400"><FiImage /></div>}
        <span className="text-sm text-gray-600">{file ? file.name : preview ? "Change image" : "Choose an image"}</span>
      </label>
    </Field>
  );
}

export default function ProductEditorPage() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const listed = useAppSelector((s) => s.shop.products.find((p) => String(p.id) === String(id)));

  const [details, setDetails] = useState({ name: "", description: "", categoryId: "", subCategoryId: "" });
  const [cats, setCats] = useState<{ id: string; name: string }[]>([]);
  const [subs, setSubs] = useState<{ id: string; name: string; categoryId: string }[]>([]);
  const [form, setForm] = useState<NutritionForm>({ ...EMPTY_FORM });
  const [report, setReport] = useState<any>(null);
  const [stored, setStored] = useState<{ loading: boolean; profile: any }>({ loading: editing, profile: null });
  const [lookup, setLookup] = useState<Lookup>({ state: "idle", candidates: [], warnings: [] });
  const [photo, setPhoto] = useState<File | null>(null);
  const [label, setLabel] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [sources, setSources] = useState<any>(null);

  const touched = useRef(false); // nutrition typed by the admin is never overwritten by a lookup
  const dirty = useRef(false); // live grade only after something changed
  const beforeFill = useRef<NutritionForm | null>(null);

  // ---- categories ----
  useEffect(() => {
    Promise.all([Categories.list(), SubCategories.list()])
      .then(([c, s]) => {
        setCats(c.map((x) => ({ id: String(x.id), name: String(x.name ?? "").trim() })));
        setSubs(s.map((x) => ({ id: String(x.id), name: String(x.name ?? "").trim(), categoryId: String(x.category_id) })));
      })
      .catch((e) => setError(e.message));
  }, []);
  const subsOfCategory = subs.filter((s) => s.categoryId === details.categoryId);

  // ---- lookup ----
  const runLookup = useCallback(
    async ({ manual = false, name = details.name, barcode = form.barcode } = {}) => {
      if (!name.trim() && !validBarcode(barcode)) return;
      setLookup({ state: "busy", candidates: [], warnings: [] });
      try {
        const r: any = await Nutrition.lookup({
          name: name.trim() || undefined,
          barcode: validBarcode(barcode) ? barcode : undefined,
          categoryId: details.categoryId ? Number(details.categoryId) : undefined,
          subCategoryId: details.subCategoryId ? Number(details.subCategoryId) : undefined,
          productForm: form.productForm || undefined,
        } as any);
        const best = r.best;
        const fill = isConfident(best) && (manual || !touched.current);
        if (fill) {
          dirty.current = true;
          setForm((f) => {
            beforeFill.current = beforeFill.current ?? f;
            return withHint(fromCandidate(f, best, r.complete), r.hint);
          });
        }
        setLookup({ state: "done", filled: fill ? best : null, candidates: r.candidates ?? [], warnings: r.warnings ?? [] });
      } catch (e) {
        setLookup({ state: "error", candidates: [], warnings: [], error: e instanceof Error ? e.message : "Lookup failed" });
      }
    },
    [details.name, details.categoryId, details.subCategoryId, form.barcode, form.productForm],
  );

  // ---- edit: load what is stored; look up when nutrition is missing or ungradable ----
  useEffect(() => {
    if (!editing) return;
    let cancelled = false;
    (async () => {
      try {
        const data: any = await Nutrition.product(id!);
        if (cancelled) return;
        const p = data.product ?? {};
        setDetails({
          name: p.name ?? listed?.name ?? "",
          description: p.description ?? listed?.description ?? "",
          categoryId: String(p.categoryId ?? listed?.categoryId ?? ""),
          subCategoryId: Number(p.subCategoryId) > 0 ? String(p.subCategoryId) : "",
        });
        setForm(data.profile ? fromProfile(data.profile, data.ingredientFacts) : fromLegacy(listed?.nutrition));
        setReport(data.health);
        setStored({ loading: false, profile: data.profile });
        Nutrition.sources(id!).then(setSources).catch(() => undefined);
        const adminEntered = data.profile && (data.profile.isVerified || ADMIN_SOURCES.includes(data.profile.source));
        if (!adminEntered && (!data.profile || data.health?.grade === "UNRATED")) {
          runLookup({ name: p.name ?? "", barcode: data.profile?.barcode ?? "" });
        }
      } catch (e) {
        if (!cancelled) {
          setStored({ loading: false, profile: null });
          setError(e instanceof Error ? e.message : "Could not load the product");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // ---- add: look up as the name is typed ----
  useEffect(() => {
    if (editing || details.name.trim().length < 3 || touched.current) return;
    const t = setTimeout(() => runLookup({ name: details.name }), 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [details.name, details.categoryId, details.subCategoryId, editing]);

  // ---- live grade ----
  useEffect(() => {
    if (!dirty.current || !macrosValid(form)) return;
    if (valuesImpossible(form)) {
      setReport(null);
      return;
    }
    const t = setTimeout(() => {
      Nutrition.preview(toPreviewBody(form))
        .then(setReport)
        .catch(() => undefined); // the last grade stays; saving reports real errors
    }, 500);
    return () => clearTimeout(t);
  }, [form]);

  const setNutrition = (updates: NutritionForm) => {
    touched.current = true;
    dirty.current = true;
    setForm((f) => withEdits(f, updates));
  };
  const useCandidate = (c: any) => {
    touched.current = true;
    dirty.current = true;
    setForm((f) => {
      beforeFill.current = beforeFill.current ?? f;
      return fromCandidate(f, c);
    });
    setLookup((l) => ({ ...l, filled: c }));
  };
  const discardFill = () => {
    if (beforeFill.current) setForm(beforeFill.current);
    beforeFill.current = null;
    setLookup((l) => ({ ...l, filled: null }));
  };

  // ---- save ----
  const onSave = async () => {
    setError("");
    if (!details.name.trim() || !details.categoryId) return setError("Enter the product name and choose a category.");
    if (valuesImpossible(form))
      return setError(`These values can't be per ${form.basisGrams || 100} g (more than 100 g of macros or 900 kcal). Enter the values per 100 g, or the pack weight under "Values per".`);
    if (!macrosValid(form)) return setError("Energy, protein, carbohydrates and fat are required. Try “Find nutrition”.");

    setSaving(true);
    try {
      // 1. The product (Product/update resets any macro it is not sent, so all are sent).
      const macros = legacyMacros(form);
      const name = details.name.trim();
      const legacy = {
        ...(editing && { id }),
        name,
        description: details.description,
        categoryId: details.categoryId,
        subCategoryId: details.subCategoryId,
        ...macros,
        summary:
          `There are ${macros.cal_grm} calories in 100 grams of <b>${name}</b> \n  ` +
          `Calories Breakdown: <b>${macros.fat_percent}%</b> fat, <b>${macros.carbs_percent}%</b> carbs, <b>${macros.protein_percent}%</b> protein.`,
      };
      const { result } = await api.post<any>("Product/update", legacy);
      const productId = String(editing ? id : result?.id ?? "");
      if (!productId) throw new Error("The product was not saved.");

      // 2. Images.
      if (photo) await uploadFile("Product/imageUpload", photo, { id: productId });
      if (label) await uploadFile("Product/imageNxUpload", label, { id: productId });

      // 3. Full nutrition label + grade.
      const basics = {
        name,
        categoryId: Number(details.categoryId),
        ...(Number(details.subCategoryId) > 0 && { subCategoryId: Number(details.subCategoryId) }),
        ...(details.description && { description: details.description }),
      };
      const saved: any = await Nutrition.save(productId, toSaveBody(form, basics)).catch((e) => {
        throw new Error(`Product saved, but its nutrition was not: ${e.message}`);
      });
      const g = saved?.health;
      toast.success(g ? `Saved. Health grade: ${g.grade === "UNRATED" ? "not yet rated" : `${GRADE_LABELS[g.grade] ?? g.grade} (${g.eatProteinScore}/100)`}` : "Saved");
      dispatch(fetchProducts());
      navigate("/shop/products");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const needsReview = stored.profile?.needsReview && !touched.current;

  return (
    <div className={page}>
      <div className={container}>
        <PageHeader
          title={editing ? details.name || "Edit product" : "Add product"}
          subtitle="Product details, full nutrition label and live health grade"
          actions={
            <Link to="/shop/products" className="px-4 py-2 bg-white/20 border border-white/30 text-white rounded-lg hover:bg-white/30 flex items-center gap-2">
              <FiArrowLeft /> Products
            </Link>
          }
        />
        {stored.loading ? (
          <Loading />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card title="Product">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Field label="Name" hint={editing ? undefined : "Nutrition is looked up as you type"}>
                      <input className={inputClass} value={details.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} />
                    </Field>
                  </div>
                  <Field label="Category">
                    <select className={inputClass} value={details.categoryId} onChange={(e) => setDetails({ ...details, categoryId: e.target.value, subCategoryId: "" })}>
                      <option value="">Choose…</option>
                      {cats.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Sub category">
                    <select className={inputClass} value={details.subCategoryId} onChange={(e) => setDetails({ ...details, subCategoryId: e.target.value })} disabled={!details.categoryId}>
                      <option value="">None</option>
                      {subsOfCategory.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <div className="md:col-span-2">
                    <Field label="Description">
                      <textarea rows={2} className={inputClass} value={details.description} onChange={(e) => setDetails({ ...details, description: e.target.value })} />
                    </Field>
                  </div>
                  <ImagePick label="Product photo" current={listed?.image} file={photo} onPick={setPhoto} />
                  <ImagePick label="Nutrition label photo" current={listed?.nutrition?.image} file={label} onPick={setLabel} />
                </div>
              </Card>

              {/* Lookup results */}
              <Card
                title="Find nutrition"
                actions={
                  <Btn small variant="secondary" disabled={lookup.state === "busy"} onClick={() => runLookup({ manual: true })}>
                    <span className="flex items-center gap-1">
                      <FiSearch /> {lookup.state === "busy" ? "Searching…" : "Find nutrition"}
                    </span>
                  </Btn>
                }
              >
                <p className="text-sm text-gray-600 mb-3">Searches Open Food Facts, USDA and FatSecret by name (or barcode, under Classification). A confident match fills the form; check it before saving.</p>
                {needsReview && <div className="mb-3 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-800">This product's nutrition is waiting for an expert review.</div>}
                {lookup.state === "busy" && <Loading label="Searching food databases…" />}
                {lookup.state === "error" && <ErrorBanner error={lookup.error ?? "Lookup failed"} />}
                {lookup.filled && (
                  <div className="mb-3 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm text-emerald-900 flex items-center justify-between gap-3">
                    <span>
                      Filled from <b>{lookup.filled.name}</b> ({SOURCE_NAMES[lookup.filled.source] ?? lookup.filled.source}, {Math.round(lookup.filled.confidence * 100)}% match)
                      {lookup.filled.url && (
                        <a className="ml-2 underline" href={lookup.filled.url} target="_blank" rel="noreferrer">
                          view
                        </a>
                      )}
                    </span>
                    <button onClick={discardFill} className="flex items-center gap-1 text-emerald-800 hover:underline whitespace-nowrap">
                      <FiRotateCcw /> Don't use this
                    </button>
                  </div>
                )}
                {lookup.state === "done" && !lookup.filled && lookup.candidates.length === 0 && <p className="text-sm text-gray-500">No match found. Enter the values from the pack label.</p>}
                {lookup.candidates.length > 0 && (
                  <div className="divide-y divide-gray-100 border border-gray-100 rounded-lg">
                    {lookup.candidates.slice(0, 6).map((c) => (
                      <div key={c.recordId} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 truncate">
                            {c.name} {c.brand && <span className="text-gray-500">· {c.brand}</span>}
                          </div>
                          <div className="text-xs text-gray-500">
                            {SOURCE_NAMES[c.source] ?? c.source} · {Math.round((c.confidence ?? 0) * 100)}% · {c.values?.calories ?? "?"} kcal, {c.values?.protein ?? "?"} g protein /100 g
                            {c.missing?.length ? ` · missing ${c.missing.slice(0, 3).join(", ")}` : ""}
                          </div>
                        </div>
                        {lookup.filled?.recordId === c.recordId ? (
                          <Badge color="green">In use</Badge>
                        ) : (
                          <Btn small variant="secondary" onClick={() => useCandidate(c)}>
                            Use
                          </Btn>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {lookup.warnings.length > 0 && <p className="text-xs text-amber-700 mt-2">{lookup.warnings.join(" · ")}</p>}
              </Card>

              <NutritionSections f={form} set={setNutrition} />

              {error && <ErrorBanner error={error} />}
              <div className="flex justify-end gap-3">
                <Btn variant="secondary" onClick={() => navigate("/shop/products")}>
                  Cancel
                </Btn>
                <Btn disabled={saving} onClick={onSave}>
                  {saving ? "Saving…" : editing ? "Save product" : "Add product"}
                </Btn>
              </div>
            </div>

            <div className="space-y-6">
              <div className="lg:sticky lg:top-4 space-y-6">
                <Card title="Health grade">
                  {valuesImpossible(form) ? (
                    <p className="text-sm text-red-600">These values can't be per {form.basisGrams || 100} g; fix them to see the grade.</p>
                  ) : (
                    <HealthCard health={report} />
                  )}
                </Card>
                {editing && sources?.sources?.length > 0 && (
                  <Card title="Sources">
                    {sources.sources.map((s: any) => (
                      <div key={s.recordId} className="text-sm mb-2">
                        <div className="font-medium text-gray-900">{s.name}</div>
                        <div className="text-xs text-gray-500">
                          {SOURCE_NAMES[s.source] ?? s.source} · {Math.round((s.confidence ?? 0) * 100)}%
                        </div>
                      </div>
                    ))}
                    <Link to={`/nutrition/products/${id}`} className="text-sm text-emerald-700 hover:underline">
                      Manage sources and history →
                    </Link>
                  </Card>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
