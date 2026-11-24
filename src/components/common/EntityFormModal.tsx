import React, { useEffect, useState } from "react";
import { FiImage } from "react-icons/fi";

/**
 * A create/edit form for simple catalog records, in the panel's modal style.
 * Saving is async: the modal stays open (with the error shown) if the API refuses.
 */
export type FieldDef =
  | { key: string; label: string; type: "text" | "number"; required?: boolean; placeholder?: string }
  | { key: string; label: string; type: "select"; options: { value: string; label: string }[]; required?: boolean }
  | { key: string; label: string; type: "status" }
  | { key: string; label: string; type: "image"; required?: boolean };

export type FormValues = Record<string, any>;

interface Props {
  open: boolean;
  title: string;
  submitLabel: string;
  fields: FieldDef[];
  initial: FormValues;
  onSubmit: (values: FormValues) => Promise<unknown>;
  onClose: () => void;
}

const inputClass = (error?: string) =>
  `w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#258440] focus:border-transparent transition-all duration-200 ${
    error ? "border-[#D7201A]" : "border-gray-300"
  }`;

export default function EntityFormModal({ open, title, submitLabel, fields, initial, onSubmit, onClose }: Props) {
  const [values, setValues] = useState<FormValues>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (open) {
      setValues(initial);
      setErrors({});
      setServerError("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const set = (key: string, value: unknown) => setValues((v) => ({ ...v, [key]: value }));

  const validate = () => {
    const next: Record<string, string> = {};
    for (const f of fields) {
      if (!("required" in f) || !f.required) continue;
      if (f.type === "image") {
        if (!values[`${f.key}File`] && !values[f.key]) next[f.key] = `${f.label} is required`;
      } else if (!String(values[f.key] ?? "").trim()) {
        next[f.key] = `${f.label} is required`;
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    if (!validate() || saving) return;
    setSaving(true);
    setServerError("");
    try {
      await onSubmit(values);
      onClose();
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md transform transition-all max-h-[90vh] overflow-y-auto">
        <div className="bg-[#258440] text-white px-6 py-4 rounded-t-xl">
          <h2 className="text-xl font-semibold">{title}</h2>
        </div>

        <div className="p-6">
          {fields.map((f) => (
            <div className="mb-4" key={f.key}>
              <label className="block text-sm font-medium text-gray-700 mb-2">{f.label}</label>

              {(f.type === "text" || f.type === "number") && (
                <input
                  type={f.type}
                  placeholder={f.placeholder}
                  className={inputClass(errors[f.key])}
                  value={values[f.key] ?? ""}
                  onChange={(e) => set(f.key, e.target.value)}
                />
              )}

              {f.type === "select" && (
                <select className={inputClass(errors[f.key])} value={values[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)}>
                  <option value="">Select…</option>
                  {f.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              )}

              {f.type === "status" && (
                <select className={inputClass()} value={values[f.key] ?? "Active"} onChange={(e) => set(f.key, e.target.value)}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              )}

              {f.type === "image" && (
                <>
                  <input
                    type="file"
                    id={`field-${f.key}`}
                    accept="image/png,image/jpeg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      set(`${f.key}File`, file);
                      set(`${f.key}Preview`, URL.createObjectURL(file));
                    }}
                  />
                  <label
                    htmlFor={`field-${f.key}`}
                    className={`w-full px-4 py-2 border rounded-lg flex items-center cursor-pointer ${errors[f.key] ? "border-[#D7201A]" : "border-gray-300"}`}
                  >
                    <FiImage className="h-5 w-5 text-gray-400 mr-2" />
                    <span className="text-gray-700">{values[`${f.key}File`]?.name || "Choose an image (JPG/PNG, max 1 MB)"}</span>
                  </label>
                  {(values[`${f.key}Preview`] || values[f.key]) && (
                    <div className="mt-2 h-24 w-full rounded-lg overflow-hidden bg-gray-100">
                      <img src={values[`${f.key}Preview`] || values[f.key]} alt="" className="h-full w-full object-cover" />
                    </div>
                  )}
                </>
              )}

              {errors[f.key] && <p className="mt-1 text-sm text-[#D7201A]">{errors[f.key]}</p>}
            </div>
          ))}

          {serverError && (
            <p className="mb-4 text-sm text-[#D7201A]" role="alert">
              {serverError}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <button
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              onClick={submit}
              disabled={saving}
              className="px-4 py-2 bg-[#258440] text-white rounded-lg hover:bg-[#1E803A] transition-colors duration-200 disabled:opacity-60"
            >
              {saving ? "Saving…" : submitLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
