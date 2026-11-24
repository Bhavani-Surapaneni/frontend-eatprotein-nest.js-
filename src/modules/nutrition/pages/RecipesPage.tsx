import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FiEdit2, FiPlus, FiTrash2, FiX } from "react-icons/fi";
import { Nutrition } from "../../../api/nutrition";
import { Badge, Btn, container, Empty, ErrorBanner, Field, HeaderButton, inputClass, Loading, Modal, page, PageHeader, Pager, RefreshButton, useLoad } from "../../../components/common/kit";

type Recipe = {
  id: number;
  name: string;
  imagePath: string | null;
  imageCredit: string | null;
  cookMinutes: number;
  servings: number | null;
  description: string | null;
  ingredients: string[];
  steps: string[];
  isActive: boolean;
  products: { id: number; name: string }[];
};

const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

/** Product picker backed by nutrition/admin/combo-products?search= (2+ letters). */
function ProductPicker({ value, onChange }: { value: { id: number; name: string }[]; onChange: (v: { id: number; name: string }[]) => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<any[]>([]);
  useEffect(() => {
    if (q.trim().length < 2) {
      setHits([]);
      return;
    }
    const t = setTimeout(() => {
      Nutrition.searchProducts(q.trim())
        .then((r: any) => setHits(Array.isArray(r) ? r : r?.items ?? []))
        .catch(() => setHits([]));
    }, 300);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {value.map((p) => (
          <span key={p.id} className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-800 rounded-full text-xs">
            {p.name}
            <button type="button" onClick={() => onChange(value.filter((x) => x.id !== p.id))} aria-label="Remove">
              <FiX />
            </button>
          </span>
        ))}
      </div>
      <input className={inputClass} placeholder="Type 2+ letters to find products" value={q} onChange={(e) => setQ(e.target.value)} />
      {hits.length > 0 && (
        <div className="mt-1 border border-gray-200 rounded-lg max-h-40 overflow-y-auto">
          {hits
            .filter((h) => !value.some((v) => v.id === Number(h.id ?? h.productId)))
            .slice(0, 20)
            .map((h) => (
              <button
                type="button"
                key={h.id ?? h.productId}
                className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-50"
                onClick={() => {
                  onChange([...value, { id: Number(h.id ?? h.productId), name: h.name }]);
                  setQ("");
                }}
              >
                {h.name}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

export default function RecipesPage() {
  const [pageNo, setPageNo] = useState(1);
  const { data, error, loading, reload } = useLoad(() => Nutrition.recipes({ page: pageNo, limit: 20 }), [pageNo]);
  const [edit, setEdit] = useState<Partial<Recipe> & { ingredientsText?: string; stepsText?: string } | null>(null);
  const [del, setDel] = useState<Recipe | null>(null);
  const [saving, setSaving] = useState(false);

  const open = (r?: Recipe) =>
    setEdit(
      r
        ? { ...r, ingredientsText: r.ingredients.join("\n"), stepsText: r.steps.join("\n") }
        : { name: "", cookMinutes: 30, servings: 2, description: "", ingredientsText: "", stepsText: "", products: [], isActive: true },
    );

  const save = async () => {
    if (!edit) return;
    if (!edit.name?.trim()) return toast.error("Name is required");
    if (!edit.products?.length) return toast.error("Link at least one product");
    const body = {
      name: edit.name.trim(),
      cookMinutes: Number(edit.cookMinutes) || 1,
      servings: edit.servings ? Number(edit.servings) : undefined,
      description: edit.description || undefined,
      imagePath: edit.imagePath || undefined,
      ingredients: lines(edit.ingredientsText ?? ""),
      steps: lines(edit.stepsText ?? ""),
      productIds: edit.products.map((p) => p.id),
      isActive: edit.isActive,
    };
    setSaving(true);
    try {
      if (edit.id) await Nutrition.updateRecipe(edit.id, body);
      else await Nutrition.createRecipe(body);
      toast.success("Recipe saved");
      setEdit(null);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!del) return;
    try {
      await Nutrition.deleteRecipe(del.id);
      toast.success("Recipe deleted");
      setDel(null);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete");
    }
  };

  return (
    <div className={page}>
      <div className={container}>
        <PageHeader
          title="Recipes"
          subtitle="Recipes shown on product pages in the app, linked to the products they use"
          actions={
            <>
              <RefreshButton onClick={reload} loading={loading} />
              <HeaderButton primary onClick={() => open()}>
                <FiPlus /> Add Recipe
              </HeaderButton>
            </>
          }
        />
        <div className="bg-white rounded-xl shadow-sm p-6">
          {error && <ErrorBanner error={error} onRetry={reload} />}
          {loading && !data ? (
            <Loading />
          ) : !data?.items.length ? (
            <Empty>No recipes yet.</Empty>
          ) : (
            <>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3 text-left">Recipe</th>
                    <th className="px-4 py-3 text-left">Cook time</th>
                    <th className="px-4 py-3 text-left">Serves</th>
                    <th className="px-4 py-3 text-left">Products</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.items.map((r: Recipe) => (
                    <tr key={r.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{r.name}</div>
                        {r.description && <div className="text-xs text-gray-500">{r.description}</div>}
                      </td>
                      <td className="px-4 py-3">{r.cookMinutes} min</td>
                      <td className="px-4 py-3">{r.servings ?? "—"}</td>
                      <td className="px-4 py-3">{r.products.map((p) => p.name).join(", ")}</td>
                      <td className="px-4 py-3">
                        <Badge color={r.isActive ? "green" : "gray"}>{r.isActive ? "Active" : "Hidden"}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-3">
                          <button onClick={() => open(r)} className="text-emerald-700" aria-label="Edit">
                            <FiEdit2 />
                          </button>
                          <button onClick={() => setDel(r)} className="text-red-600" aria-label="Delete">
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pager page={data.page} totalPages={data.totalPages} total={data.total} onPage={setPageNo} />
            </>
          )}
        </div>
      </div>

      <Modal
        open={!!edit}
        wide
        title={edit?.id ? "Edit Recipe" : "Add Recipe"}
        onClose={() => setEdit(null)}
        footer={
          <>
            <Btn variant="secondary" onClick={() => setEdit(null)}>
              Cancel
            </Btn>
            <Btn disabled={saving} onClick={save}>
              {saving ? "Saving…" : "Save"}
            </Btn>
          </>
        }
      >
        {edit && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Field label="Name">
                <input className={inputClass} value={edit.name ?? ""} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
              </Field>
            </div>
            <Field label="Cook time (minutes)">
              <input type="number" min={1} className={inputClass} value={edit.cookMinutes ?? ""} onChange={(e) => setEdit({ ...edit, cookMinutes: Number(e.target.value) })} />
            </Field>
            <Field label="Serves">
              <input type="number" min={1} className={inputClass} value={edit.servings ?? ""} onChange={(e) => setEdit({ ...edit, servings: Number(e.target.value) })} />
            </Field>
            <div className="md:col-span-2">
              <Field label="Description">
                <textarea rows={2} className={inputClass} value={edit.description ?? ""} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
              </Field>
            </div>
            <Field label="Ingredients" hint="One per line">
              <textarea rows={6} className={inputClass} value={edit.ingredientsText} onChange={(e) => setEdit({ ...edit, ingredientsText: e.target.value })} />
            </Field>
            <Field label="Steps" hint="One per line">
              <textarea rows={6} className={inputClass} value={edit.stepsText} onChange={(e) => setEdit({ ...edit, stepsText: e.target.value })} />
            </Field>
            <div className="md:col-span-2">
              <span className="block text-sm font-medium text-gray-700 mb-1">Products used</span>
              <ProductPicker value={edit.products ?? []} onChange={(products) => setEdit({ ...edit, products })} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!edit.isActive} onChange={(e) => setEdit({ ...edit, isActive: e.target.checked })} /> Show in the app
            </label>
          </div>
        )}
      </Modal>

      <Modal
        open={!!del}
        danger
        title="Delete Recipe"
        onClose={() => setDel(null)}
        footer={
          <>
            <Btn variant="secondary" onClick={() => setDel(null)}>
              Cancel
            </Btn>
            <Btn variant="danger" onClick={remove}>
              Delete
            </Btn>
          </>
        }
      >
        Delete “{del?.name}”? It disappears from the products it is linked to.
      </Modal>
    </div>
  );
}
