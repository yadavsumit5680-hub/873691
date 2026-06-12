import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Plus, Trash2, Edit2, Check, X, Package, Barcode, Search } from "lucide-react";
import { customProductsStorage } from "@/lib/storage";
import { getAllProducts, CATEGORIES, getCategoryIcon } from "@/lib/products";
import { Product } from "@/lib/types";

const EMPTY_FORM: Omit<Product, "custom"> = {
  barcode: "",
  name: "",
  category: "Grocery",
  price: 0,
  weight: "",
};

function generateBarcode() {
  return "QL" + Date.now().toString().slice(-11);
}

export default function StaffProductsPage() {
  const [, navigate] = useLocation();
  const [products, setProducts] = useState(getAllProducts());
  const [showForm, setShowForm] = useState(false);
  const [editBarcode, setEditBarcode] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof typeof EMPTY_FORM, string>>>({});
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"all" | "custom">("all");
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = products.filter((p) => {
    const matchTab = tab === "all" || p.custom;
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.barcode.includes(q);
    return matchTab && matchSearch;
  });

  const validate = () => {
    const e: typeof formErrors = {};
    if (!form.barcode.trim()) e.barcode = "Barcode is required";
    else if (products.some((p) => p.barcode === form.barcode && p.barcode !== editBarcode)) e.barcode = "Barcode already exists";
    if (!form.name.trim()) e.name = "Product name is required";
    if (!form.price || form.price <= 0) e.price = "Enter a valid price";
    if (!form.weight.trim()) e.weight = "Weight/size is required";
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    customProductsStorage.add({ ...form, custom: true });
    setProducts(getAllProducts());
    resetForm();
    setSaving(false);
  };

  const handleEdit = (product: Product) => {
    setForm({ barcode: product.barcode, name: product.name, category: product.category, price: product.price, weight: product.weight });
    setEditBarcode(product.barcode);
    setShowForm(true);
    setFormErrors({});
  };

  const handleDelete = (barcode: string) => {
    customProductsStorage.remove(barcode);
    setProducts(getAllProducts());
    setDeleteConfirm(null);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditBarcode(null);
    setForm({ ...EMPTY_FORM });
    setFormErrors({});
  };

  const field = (key: keyof typeof EMPTY_FORM, label: string, node: React.ReactNode) => (
    <div>
      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">{label}</label>
      {node}
      {formErrors[key] && <p className="text-red-500 text-xs mt-1 font-medium">{formErrors[key]}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/staff/dashboard")} className="text-gray-500">
            <ArrowLeft size={22} />
          </button>
          <div className="flex-1">
            <h1 className="font-bold text-gray-900 text-xl">Product Catalogue</h1>
            <p className="text-xs text-gray-400 mt-0.5">{products.length} products · {products.filter((p) => p.custom).length} custom</p>
          </div>
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="flex items-center gap-1.5 bg-primary text-white rounded-xl px-3.5 py-2.5 text-sm font-bold shadow-sm shadow-primary/30"
          >
            <Plus size={15} />
            Add
          </button>
        </div>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="mx-4 mt-4 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-primary/10 px-4 py-3 flex items-center justify-between border-b border-primary/10">
            <div className="flex items-center gap-2">
              <Package size={16} className="text-primary" />
              <p className="font-bold text-primary text-sm">{editBarcode ? "Edit Product" : "Add New Product"}</p>
            </div>
            <button onClick={resetForm} className="text-gray-400"><X size={18} /></button>
          </div>

          <div className="px-4 py-4 space-y-4">
            {field("barcode", "Barcode / SKU",
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.barcode}
                  onChange={(e) => setForm((f) => ({ ...f, barcode: e.target.value }))}
                  disabled={!!editBarcode}
                  placeholder="e.g. 8901234567890"
                  className={`flex-1 bg-gray-50 border rounded-xl px-4 py-3 text-sm outline-none ${formErrors.barcode ? "border-red-300" : "border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20"} ${editBarcode ? "opacity-60" : ""}`}
                />
                {!editBarcode && (
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, barcode: generateBarcode() }))}
                    className="flex items-center gap-1 bg-gray-100 text-gray-600 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap"
                  >
                    <Barcode size={13} />
                    Auto
                  </button>
                )}
              </div>
            )}

            {field("name", "Product Name",
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Amul Butter 500g"
                className={`w-full bg-gray-50 border rounded-xl px-4 py-3 text-sm outline-none ${formErrors.name ? "border-red-300" : "border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20"}`}
              />
            )}

            {field("category", "Category",
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{getCategoryIcon(c)} {c}</option>)}
              </select>
            )}

            <div className="grid grid-cols-2 gap-3">
              {field("price", "Price (₹)",
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">₹</span>
                  <input
                    type="number"
                    value={form.price || ""}
                    onChange={(e) => setForm((f) => ({ ...f, price: parseFloat(e.target.value) || 0 }))}
                    placeholder="0.00"
                    min={0}
                    step={0.5}
                    className={`w-full bg-gray-50 border rounded-xl pl-7 pr-4 py-3 text-sm outline-none ${formErrors.price ? "border-red-300" : "border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20"}`}
                  />
                </div>
              )}
              {field("weight", "Weight / Size",
                <input
                  type="text"
                  value={form.weight}
                  onChange={(e) => setForm((f) => ({ ...f, weight: e.target.value }))}
                  placeholder="e.g. 500g, 1L"
                  className={`w-full bg-gray-50 border rounded-xl px-4 py-3 text-sm outline-none ${formErrors.weight ? "border-red-300" : "border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20"}`}
                />
              )}
            </div>

            <div className="flex gap-3 pt-1">
              <button onClick={resetForm} className="flex-1 bg-gray-50 border border-gray-200 text-gray-600 rounded-xl py-3 font-semibold text-sm">
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-primary text-white rounded-xl py-3 font-bold text-sm flex items-center justify-center gap-2 shadow-sm disabled:opacity-70"
              >
                {saving ? (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : <Check size={15} />}
                {editBarcode ? "Save Changes" : "Add Product"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search + tabs */}
      <div className="px-4 mt-4">
        <div className="relative mb-3">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-sm outline-none focus:border-primary shadow-sm"
          />
        </div>
        <div className="flex gap-2 bg-gray-100 rounded-xl p-1">
          {(["all", "custom"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${tab === t ? "bg-white shadow text-gray-800" : "text-gray-500"}`}
            >
              {t === "all" ? `All (${products.length})` : `Custom (${products.filter(p => p.custom).length})`}
            </button>
          ))}
        </div>
      </div>

      {/* Product list */}
      <div className="px-4 mt-3 space-y-2">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl px-4 py-10 text-center shadow-sm">
            <p className="text-gray-400 text-sm">{tab === "custom" ? "No custom products yet. Tap + Add to create one." : "No products found."}</p>
          </div>
        ) : (
          filtered.map((product) => (
            <div key={product.barcode} className="bg-white rounded-2xl px-4 py-3.5 shadow-sm border border-gray-50 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 text-lg">
                {getCategoryIcon(product.category)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="font-semibold text-gray-800 text-sm truncate">{product.name}</p>
                  {product.custom && (
                    <span className="text-[9px] font-bold bg-primary/10 text-primary px-1.5 py-0.5 rounded-full flex-shrink-0">CUSTOM</span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{product.category} · {product.weight}</p>
                <p className="text-xs text-gray-300 mt-0.5 font-mono">{product.barcode}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-bold text-primary text-sm">₹{product.price}</p>
                <div className="flex items-center gap-1 mt-1.5">
                    <button
                      onClick={() => handleEdit(product)}
                      className="w-7 h-7 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center"
                      title="Edit product"
                    >
                      <Edit2 size={12} />
                    </button>
                    {product.custom && (
                      deleteConfirm === product.barcode ? (
                        <div className="flex gap-1">
                          <button onClick={() => handleDelete(product.barcode)} className="w-7 h-7 rounded-lg bg-red-500 text-white flex items-center justify-center">
                            <Check size={12} />
                          </button>
                          <button onClick={() => setDeleteConfirm(null)} className="w-7 h-7 rounded-lg bg-gray-100 text-gray-500 flex items-center justify-center">
                            <X size={12} />
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => setDeleteConfirm(product.barcode)} className="w-7 h-7 rounded-lg bg-red-50 text-red-400 flex items-center justify-center">
                          <Trash2 size={12} />
                        </button>
                      )
                    )}
                  </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
