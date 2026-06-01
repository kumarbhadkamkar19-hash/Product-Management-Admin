import { useState, useEffect } from "react";
import { X, Check, Plus } from "lucide-react";
import api from "../../services/api";

// Backend schema: text|textarea|number|select|checkbox|radio|boolean
const ATTRIBUTE_TYPES = [
  "text",
  "textarea",
  "number",
  "select",
  "checkbox",
  "radio",
  "boolean",
];

const defaultForm = {
  key: "",
  label: "",
  type: "text",
  required: false,
  placeholder: "",
  options: "",
};

export default function Attributes() {
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [attributes, setAttributes] = useState([]);
  const [selectedCat, setSelectedCat] = useState("");
  const [selectedSub, setSelectedSub] = useState("");
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleteId, setDeleteId] = useState(null);

  // Fetch categories
  useEffect(() => {
    api
      .get("/categories?limit=100&status=active")
      .then(({ data }) => {
        setCategories(data.data || []); // ✅ fixed
      })
      .catch(() => setError("Failed to load categories"));
  }, []);

  // Fetch sub-categories when category changes
  useEffect(() => {
    if (!selectedCat) {
      setSubCategories([]);
      setSelectedSub("");
      setAttributes([]);
      return;
    }
    api
      .get(`/sub-categories/${selectedCat}?limit=100`)
      .then(({ data }) => {
        setSubCategories(data.data || []); // ✅ fixed
      })
      .catch(() => {});
  }, [selectedCat]);

  // Fetch attributes when category/subCategory selected
  useEffect(() => {
    if (!selectedCat) {
      setAttributes([]);
      return;
    }
    const params = new URLSearchParams({ categoryId: selectedCat });
    if (selectedSub) params.append("subCategoryId", selectedSub);
    api
      .get(`/attributes/filter?${params}`)
      .then(({ data }) => {
        setAttributes(data.data || []); // ✅ fixed
      })
      .catch(() => {});
  }, [selectedCat, selectedSub]);

  // options need for select/radio/checkbox
  const needsOptions = (type) => ["select", "radio", "checkbox"].includes(type);

  const handleAdd = async () => {
    if (!selectedCat) {
      setError("Please select a category");
      return;
    }
    if (!form.key.trim()) {
      setError("Attribute key is required");
      return;
    }
    if (!form.label.trim()) {
      setError("Attribute label is required");
      return;
    }
    if (needsOptions(form.type) && !form.options.trim()) {
      setError(`Options are required for type '${form.type}'`);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const payload = {
        key: form.key.trim().toLowerCase().replace(/\s+/g, "_"),
        label: form.label.trim(),
        type: form.type, // ✅ backend expects 'type' not 'dataType'
        required: form.required,
        placeholder: form.placeholder.trim() || undefined,
        category: selectedCat, // ✅ backend expects 'category' not 'categoryId'
        subCategory: selectedSub || undefined, // ✅ backend expects 'subCategory' not 'subCategoryId'
        options: needsOptions(form.type)
          ? form.options
              .split(",")
              .map((o) => o.trim())
              .filter(Boolean)
          : undefined,
      };
      const { data } = await api.post("/attributes", payload);
      setAttributes((prev) => [data.data, ...prev]); // ✅ fixed
      setForm(defaultForm);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add attribute");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (id) => {
    setError("");
    try {
      const payload = {
        ...editForm,
        options:
          needsOptions(editForm.type) && editForm.options
            ? editForm.options
                .split(",")
                .map((o) => o.trim())
                .filter(Boolean)
            : undefined,
      };
      const { data } = await api.put(`/attributes/${id}`, payload);
      setAttributes((prev) => prev.map((a) => (a._id === id ? data.data : a))); // ✅ fixed
      setEditId(null);
      setEditForm({});
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/attributes/${id}`);
      setAttributes((prev) => prev.filter((a) => a._id !== id));
      setDeleteId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete");
    }
  };

  const startEdit = (attr) => {
    setEditId(attr._id);
    setEditForm({
      key: attr.key,
      label: attr.label,
      type: attr.type,
      required: attr.required,
      placeholder: attr.placeholder || "",
      options: Array.isArray(attr.options) ? attr.options.join(", ") : "",
    });
  };

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 mb-6">
        Attribute Management
      </h1>

      {/* Form Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedCat}
              onChange={(e) => {
                setSelectedCat(e.target.value);
                setSelectedSub("");
                setError("");
              }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Select Category --</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sub-Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sub-Category{" "}
              <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <select
              value={selectedSub}
              onChange={(e) => {
                setSelectedSub(e.target.value);
                setError("");
              }}
              disabled={!selectedCat}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400"
            >
              <option value="">-- All SubCategories --</option>
              {subCategories.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Key <span className="text-red-500">*</span>
            </label>
            <input
              value={form.key}
              onChange={(e) => {
                setForm({ ...form, key: e.target.value });
                setError("");
              }}
              placeholder="e.g. brand, weight, screen_size"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-400 mt-1">
              Lowercase, no spaces (auto-formatted)
            </p>
          </div>

          {/* Label */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Label <span className="text-red-500">*</span>
            </label>
            <input
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              placeholder="e.g. Brand, Weight (kg), Screen Size"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type <span className="text-red-500">*</span>
            </label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {ATTRIBUTE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Required toggle */}
          <div className="flex items-center gap-3 pt-6">
            <input
              type="checkbox"
              id="required"
              checked={form.required}
              onChange={(e) => setForm({ ...form, required: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-blue-500"
            />
            <label
              htmlFor="required"
              className="text-sm font-medium text-gray-700"
            >
              Required field
            </label>
          </div>

          {/* Placeholder */}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Placeholder{" "}
              <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              value={form.placeholder}
              onChange={(e) =>
                setForm({ ...form, placeholder: e.target.value })
              }
              placeholder="e.g. Enter brand name"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Options — only for select/radio/checkbox */}
          {needsOptions(form.type) && (
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Options <span className="text-red-500">*</span>
                <span className="text-gray-400 font-normal ml-1">
                  (comma separated)
                </span>
              </label>
              <input
                value={form.options}
                onChange={(e) => setForm({ ...form, options: e.target.value })}
                placeholder="e.g. Red, Green, Blue"
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
        </div>

        {error && (
          <div className="mt-3 px-4 py-2.5 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={14} />
            </button>
          </div>
        )}

        <button
          onClick={handleAdd}
          disabled={loading || !selectedCat}
          className="mt-4 flex items-center gap-2 px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
        >
          <Plus size={16} />
          {loading ? "Adding..." : "Add Attribute"}
        </button>
      </div>

      {/* Attributes Table */}
      {selectedCat && attributes.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
            <div className="grid grid-cols-12 text-xs font-medium text-gray-500 uppercase tracking-wide">
              <span className="col-span-3">Key</span>
              <span className="col-span-3">Label</span>
              <span className="col-span-2">Type</span>
              <span className="col-span-1 text-center">Req</span>
              <span className="col-span-3 text-right">Actions</span>
            </div>
          </div>

          {attributes.map((attr, i) => (
            <div
              key={attr._id}
              className={`px-4 py-3.5 ${i !== attributes.length - 1 ? "border-b border-gray-100" : ""} hover:bg-gray-50 transition-colors`}
            >
              {editId === attr._id ? (
                <div className="grid grid-cols-12 gap-2 items-center">
                  <input
                    value={editForm.key || ""}
                    onChange={(e) =>
                      setEditForm({ ...editForm, key: e.target.value })
                    }
                    className="col-span-3 border border-blue-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="key"
                  />
                  <input
                    value={editForm.label || ""}
                    onChange={(e) =>
                      setEditForm({ ...editForm, label: e.target.value })
                    }
                    className="col-span-3 border border-blue-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="label"
                  />
                  <select
                    value={editForm.type || "text"}
                    onChange={(e) =>
                      setEditForm({ ...editForm, type: e.target.value })
                    }
                    className="col-span-2 border border-blue-300 rounded px-2 py-1.5 text-sm focus:outline-none"
                  >
                    {ATTRIBUTE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <div className="col-span-1 flex justify-center">
                    <input
                      type="checkbox"
                      checked={editForm.required || false}
                      onChange={(e) =>
                        setEditForm({ ...editForm, required: e.target.checked })
                      }
                      className="w-4 h-4"
                    />
                  </div>
                  <div className="col-span-3 flex justify-end gap-2">
                    <button
                      onClick={() => handleEdit(attr._id)}
                      className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      onClick={() => {
                        setEditId(null);
                        setEditForm({});
                      }}
                      className="p-1.5 text-gray-400 hover:bg-gray-100 rounded transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-12 items-center">
                  <span className="col-span-3 text-sm font-mono text-gray-700">
                    {attr.key}
                  </span>
                  <span className="col-span-3 text-sm text-gray-700">
                    {attr.label}
                  </span>
                  <span className="col-span-2">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded font-medium">
                      {attr.type}
                    </span>
                  </span>
                  <span className="col-span-1 text-center">
                    {attr.required ? (
                      <span className="text-red-500 text-xs font-bold">✓</span>
                    ) : (
                      <span className="text-gray-300 text-xs">—</span>
                    )}
                  </span>
                  <div className="col-span-3 flex justify-end gap-2">
                    <button
                      onClick={() => startEdit(attr)}
                      className="px-3 py-1.5 border border-blue-500 text-blue-500 hover:bg-blue-50 text-xs font-medium rounded transition-colors"
                    >
                      Edit
                    </button>
                    {deleteId === attr._id ? (
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500">Sure?</span>
                        <button
                          onClick={() => handleDelete(attr._id)}
                          className="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
                        >
                          Yes
                        </button>
                        <button
                          onClick={() => setDeleteId(null)}
                          className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteId(attr._id)}
                        className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-medium rounded transition-colors"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              )}
              {/* Show options if present */}
              {editId !== attr._id &&
                attr.options &&
                attr.options.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1 pl-0">
                    {attr.options.map((opt) => (
                      <span
                        key={opt}
                        className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded"
                      >
                        {opt}
                      </span>
                    ))}
                  </div>
                )}
            </div>
          ))}
        </div>
      )}

      {selectedCat && attributes.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 py-12 text-center text-gray-400 text-sm">
          No attributes found. Add one above.
        </div>
      )}
    </div>
  );
}
