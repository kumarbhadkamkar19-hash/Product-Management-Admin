import { useState, useEffect, useRef } from "react";
import {
  Plus,
  X,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
} from "lucide-react";
import api from "../../services/api";

const emptyForm = {
  title: "", // ✅ backend: 'title' not 'name'
  category: "", // ✅ backend: 'category' not 'categoryId'
  subCategory: "", // ✅ backend: 'subCategory' not 'subCategoryId'
  status: "draft", // ✅ backend enum: 'draft' | 'published'
  attributes: {},
  seoTitle: "",
  seoDescription: "",
  tags: "",
  rank: 0,
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [attributes, setAttributes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState("");
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const fileRef = useRef(null);

  // Initial load
  useEffect(() => {
    Promise.all([
      api
        .get("/categories?limit=100&status=active")
        .catch(() => ({ data: { data: [] } })),
      api.get("/products?limit=50").catch(() => ({ data: { data: [] } })),
    ])
      .then(([cats, prods]) => {
        setCategories(cats.data.data || []); // ✅ fixed
        setProducts(prods.data.data || []); // ✅ fixed
      })
      .finally(() => setFetchLoading(false));
  }, []);

  // SubCategories when category changes
  useEffect(() => {
    if (!form.category) {
      setSubCategories([]);
      setAttributes([]);
      return;
    }
    api
      .get(`/sub-categories/${form.category}?limit=100`)
      .then(({ data }) => {
        setSubCategories(data.data || []); // ✅ fixed
      })
      .catch(() => {});
    fetchAttributes(form.category, "");
  }, [form.category]);

  // Attributes when subCategory changes
  useEffect(() => {
    if (form.category) fetchAttributes(form.category, form.subCategory);
  }, [form.subCategory]);

  const fetchAttributes = (catId, subId) => {
    const params = new URLSearchParams({ categoryId: catId });
    if (subId) params.append("subCategoryId", subId);
    api
      .get(`/attributes/filter?${params}`)
      .then(({ data }) => {
        setAttributes(data.data || []); // ✅ fixed
      })
      .catch(() => {});
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 3);
    if (imageFiles.length + files.length > 3) {
      setError("Maximum 3 images allowed");
      return;
    }
    setImageFiles((prev) => [...prev, ...files].slice(0, 3));
    setImagePreviews((prev) =>
      [...prev, ...files.map((f) => URL.createObjectURL(f))].slice(0, 3),
    );
  };

  const removeImage = (idx) => {
    setImagePreviews((p) => p.filter((_, j) => j !== idx));
    setImageFiles((f) => f.filter((_, j) => j !== idx));
  };

  // Upload images after product created — returns image doc IDs
  const uploadImages = async (productId) => {
    if (imageFiles.length === 0) return;
    setUploadingImages(true);
    try {
      const fd = new FormData();
      imageFiles.forEach((file) => fd.append("images", file));
      fd.append("productId", productId);
      await api.post("/images/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    } catch (err) {
      console.error("Image upload failed:", err.response?.data?.message);
    } finally {
      setUploadingImages(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Product title is required");
      return;
    }
    if (!form.category) {
      setError("Please select a category");
      return;
    }
    if (!form.subCategory) {
      setError("Please select a sub-category");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        subCategory: form.subCategory,
        status: form.status,
        attributes: form.attributes,
        rank: Number(form.rank) || 0,
        tags: form.tags
          ? form.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
        seoTitle: form.seoTitle.trim() || undefined,
        seoDescription: form.seoDescription.trim() || undefined,
      };

      if (editId) {
        const { data } = await api.put(`/products/${editId}`, payload);
        setProducts((prev) =>
          prev.map((p) => (p._id === editId ? data.data : p)),
        ); // ✅ fixed
        if (imageFiles.length > 0) await uploadImages(editId);
      } else {
        const { data } = await api.post("/products", payload);
        const newProduct = data.data; // ✅ fixed
        if (imageFiles.length > 0) await uploadImages(newProduct._id);
        setProducts((prev) => [newProduct, ...prev]);
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
    setShowForm(false);
    setImageFiles([]);
    setImagePreviews([]);
    setError("");
  };

  const startEdit = (product) => {
    setForm({
      title: product.title || "",
      category: product.category?._id || product.category || "",
      subCategory: product.subCategory?._id || product.subCategory || "",
      status: product.status || "draft",
      attributes: product.attributes || {},
      seoTitle: product.seoTitle || "",
      seoDescription: product.seoDescription || "",
      tags: Array.isArray(product.tags) ? product.tags.join(", ") : "",
      rank: product.rank || 0,
    });
    setEditId(product._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      setDeleteId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete");
    }
  };

  // Render attribute input based on type
  const renderAttributeInput = (attr) => {
    const val = form.attributes[attr.key] || "";
    const onChange = (v) =>
      setForm({ ...form, attributes: { ...form.attributes, [attr.key]: v } });

    if (attr.type === "boolean") {
      return (
        <select
          value={val}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border border-gray-200 rounded px-2 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Select</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      );
    }
    if (attr.type === "select" || attr.type === "radio") {
      return (
        <select
          value={val}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border border-gray-200 rounded px-2 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Select</option>
          {attr.options?.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      );
    }
    if (attr.type === "checkbox") {
      return (
        <div className="flex flex-wrap gap-2 pt-1">
          {attr.options?.map((opt) => {
            const checked = Array.isArray(val) ? val.includes(opt) : false;
            return (
              <label
                key={opt}
                className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => {
                    const arr = Array.isArray(val) ? [...val] : [];
                    onChange(
                      e.target.checked
                        ? [...arr, opt]
                        : arr.filter((v) => v !== opt),
                    );
                  }}
                  className="w-3.5 h-3.5 rounded"
                />
                {opt}
              </label>
            );
          })}
        </div>
      );
    }
    if (attr.type === "textarea") {
      return (
        <textarea
          value={val}
          onChange={(e) => onChange(e.target.value)}
          rows={2}
          placeholder={attr.placeholder || `Enter ${attr.label}`}
          className="w-full border border-gray-200 rounded px-2 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
        />
      );
    }
    return (
      <input
        type={attr.type === "number" ? "number" : "text"}
        value={val}
        onChange={(e) => onChange(e.target.value)}
        placeholder={attr.placeholder || `Enter ${attr.label}`}
        className="w-full border border-gray-200 rounded px-2 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-900">
          Product Catalogue
        </h1>
        <button
          onClick={() => {
            resetForm();
            setShowForm(!showForm);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? "Cancel" : "Add Product"}
        </button>
      </div>

      {/* Product Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-base font-semibold text-gray-900 mb-5">
            {editId ? "Edit Product" : "Add New Product"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Title */}
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Product Title <span className="text-red-500">*</span>
                </label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Enter product title"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category: e.target.value,
                      subCategory: "",
                      attributes: {},
                    })
                  }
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

              {/* SubCategory */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Sub-Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.subCategory}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      subCategory: e.target.value,
                      attributes: {},
                    })
                  }
                  disabled={!form.category}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400"
                >
                  <option value="">-- Select Sub-Category --</option>
                  {subCategories.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>

              {/* Rank */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Rank
                </label>
                <input
                  type="number"
                  value={form.rank}
                  onChange={(e) => setForm({ ...form, rank: e.target.value })}
                  placeholder="0"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Tags */}
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Tags{" "}
                  <span className="text-gray-400 font-normal">
                    (comma separated)
                  </span>
                </label>
                <input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="e.g. phone, apple, 5g"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* SEO Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  SEO Title
                </label>
                <input
                  value={form.seoTitle}
                  onChange={(e) =>
                    setForm({ ...form, seoTitle: e.target.value })
                  }
                  placeholder="SEO title"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* SEO Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  SEO Description
                </label>
                <input
                  value={form.seoDescription}
                  onChange={(e) =>
                    setForm({ ...form, seoDescription: e.target.value })
                  }
                  placeholder="SEO description"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Images */}
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Product Images{" "}
                  <span className="text-gray-400 font-normal">
                    (max 3, jpg/png/webp, 5MB each)
                  </span>
                </label>
                <div
                  onClick={() =>
                    imageFiles.length < 3 && fileRef.current?.click()
                  }
                  className={`border-2 border-dashed rounded-lg p-4 flex flex-col items-center gap-2 transition-colors ${
                    imageFiles.length >= 3
                      ? "border-gray-100 bg-gray-50 cursor-not-allowed"
                      : "border-gray-200 cursor-pointer hover:border-blue-300 hover:bg-blue-50"
                  }`}
                >
                  <ImageIcon size={24} className="text-gray-300" />
                  <p className="text-sm text-gray-500">
                    {imageFiles.length >= 3
                      ? "Maximum 3 images reached"
                      : "Click to upload images"}
                  </p>
                  <input
                    ref={fileRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>
                {imagePreviews.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {imagePreviews.map((src, i) => (
                      <div key={i} className="relative">
                        <img
                          src={src}
                          alt=""
                          className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(i)}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
                        >
                          <X size={10} />
                        </button>
                        {i === 0 && (
                          <span className="absolute bottom-0 left-0 right-0 text-center text-white text-[9px] bg-black/40 rounded-b-lg py-0.5">
                            Primary
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Dynamic Attributes */}
              {attributes.length > 0 && (
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Product Attributes
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {attributes.map((attr) => (
                      <div key={attr._id}>
                        <label className="block text-xs text-gray-500 mb-1">
                          {attr.label}
                          {attr.required && (
                            <span className="text-red-400 ml-0.5">*</span>
                          )}
                        </label>
                        {renderAttributeInput(attr)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="mt-4 px-4 py-2.5 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center justify-between">
                <span>{error}</span>
                <button type="button" onClick={() => setError("")}>
                  <X size={14} />
                </button>
              </div>
            )}

            <div className="flex gap-3 mt-5">
              <button
                type="submit"
                disabled={loading || uploadingImages}
                className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                {uploadingImages
                  ? "Uploading images..."
                  : loading
                    ? "Saving..."
                    : editId
                      ? "Update Product"
                      : "Add Product"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2.5 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Products List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 hidden sm:block">
          <div className="grid grid-cols-12 text-xs font-medium text-gray-500 uppercase tracking-wide">
            <span className="col-span-1">#</span>
            <span className="col-span-4">Product</span>
            <span className="col-span-2">Category</span>
            <span className="col-span-1">Rank</span>
            <span className="col-span-1">Status</span>
            <span className="col-span-3 text-right">Actions</span>
          </div>
        </div>

        {fetchLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">
            No products found. Add your first product.
          </div>
        ) : (
          products.map((product, i) => {
            // images are ObjectIds populated as objects with url field
            const primaryImg = product.images?.[0]?.url || product.images?.[0];
            return (
              <div key={product._id}>
                <div
                  className={`px-4 py-3.5 ${i !== products.length - 1 ? "border-b border-gray-100" : ""} hover:bg-gray-50 transition-colors`}
                >
                  <div className="grid grid-cols-12 items-center gap-2">
                    <span className="col-span-1 text-sm text-gray-400">
                      {i + 1}
                    </span>

                    {/* Product */}
                    <div className="col-span-4 flex items-center gap-3">
                      {primaryImg ? (
                        <img
                          src={primaryImg}
                          alt={product.title}
                          className="w-10 h-10 object-cover rounded-lg flex-shrink-0 border border-gray-100"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <ImageIcon size={16} className="text-gray-300" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {product.title}
                        </p>
                        <p className="text-xs text-gray-400 truncate">
                          {product.slug}
                        </p>
                      </div>
                    </div>

                    <span className="col-span-2 text-sm text-gray-500 truncate">
                      {product.category?.name || "—"}
                    </span>
                    <span className="col-span-1 text-sm text-gray-500">
                      {product.rank ?? 0}
                    </span>
                    <span className="col-span-1">
                      <span
                        className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                          product.status === "published"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {product.status}
                      </span>
                    </span>

                    <div className="col-span-3 flex justify-end items-center gap-1.5">
                      <button
                        onClick={() =>
                          setExpandedId(
                            expandedId === product._id ? null : product._id,
                          )
                        }
                        className="p-1.5 text-gray-400 hover:bg-gray-100 rounded transition-colors"
                      >
                        {expandedId === product._id ? (
                          <ChevronUp size={15} />
                        ) : (
                          <ChevronDown size={15} />
                        )}
                      </button>
                      <button
                        onClick={() => startEdit(product)}
                        className="px-2.5 py-1.5 border border-blue-500 text-blue-500 hover:bg-blue-50 text-xs font-medium rounded transition-colors"
                      >
                        Edit
                      </button>
                      {deleteId === product._id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(product._id)}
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
                          onClick={() => setDeleteId(product._id)}
                          className="px-2.5 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-medium rounded transition-colors"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded row */}
                {expandedId === product._id && (
                  <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {product.subCategory && (
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1">
                            Sub-Category
                          </p>
                          <p className="text-sm text-gray-700">
                            {product.subCategory?.name || product.subCategory}
                          </p>
                        </div>
                      )}
                      {product.tags?.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1">
                            Tags
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {product.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {product.attributes &&
                        Object.keys(product.attributes).length > 0 && (
                          <div className="sm:col-span-2">
                            <p className="text-xs font-medium text-gray-500 mb-2">
                              Attributes
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {Object.entries(product.attributes).map(
                                ([k, v]) => (
                                  <span
                                    key={k}
                                    className="px-2.5 py-1 bg-white border border-gray-200 text-xs text-gray-600 rounded-lg"
                                  >
                                    <span className="font-medium">{k}:</span>{" "}
                                    {Array.isArray(v)
                                      ? v.join(", ")
                                      : String(v)}
                                  </span>
                                ),
                              )}
                            </div>
                          </div>
                        )}
                      {product.images?.length > 0 && (
                        <div className="sm:col-span-2">
                          <p className="text-xs font-medium text-gray-500 mb-2">
                            Images
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {product.images.map((img, idx) => {
                              const src = img?.url || img;
                              return (
                                <div key={idx} className="relative">
                                  <img
                                    src={src}
                                    alt=""
                                    className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                                  />
                                  {img?.isPrimary && (
                                    <span className="absolute bottom-0 left-0 right-0 text-center text-white text-[9px] bg-black/40 rounded-b-lg py-0.5">
                                      Primary
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
        
      {!fetchLoading && products.length > 0 && (
        <p className="mt-3 text-xs text-gray-400 text-right">
          Total: {products.length} products
        </p>
      )}
    </div>
  );
}
