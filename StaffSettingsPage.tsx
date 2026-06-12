import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Store, Check, MapPin, Hash, FileText } from "lucide-react";
import { storeSettingsStorage } from "@/lib/storage";

export default function StaffSettingsPage() {
  const [, navigate] = useLocation();
  const [settings, setSettings] = useState(storeSettingsStorage.get());
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!settings.name.trim()) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    storeSettingsStorage.set(settings);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const field = (
    label: string,
    icon: React.ReactNode,
    node: React.ReactNode,
    hint?: string
  ) => (
    <div>
      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-2">
        {icon}
        {label}
      </label>
      {node}
      {hint && <p className="text-[11px] text-gray-400 mt-1.5">{hint}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-4 flex items-center gap-3">
        <button onClick={() => navigate("/staff/dashboard")} className="text-gray-500">
          <ArrowLeft size={22} />
        </button>
        <div className="flex-1">
          <h1 className="font-bold text-gray-900 text-xl">Store Settings</h1>
          <p className="text-xs text-gray-400 mt-0.5">Customise how your store appears</p>
        </div>
      </div>

      <div className="px-4 mt-5 space-y-4">
        {/* Preview card */}
        <div className="bg-primary rounded-2xl px-5 py-5 relative overflow-hidden">
          <div className="absolute top-[-30px] right-[-30px] w-24 h-24 rounded-full bg-white/10" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-widest relative">Preview</p>
          <h2 className="text-white text-2xl font-extrabold mt-1 relative">{settings.name || "Store Name"}</h2>
          <p className="text-white/70 text-xs mt-0.5 relative">{settings.tagline || "Your tagline here"}</p>
          {settings.address && (
            <p className="text-white/60 text-xs mt-2 relative flex items-center gap-1">
              <MapPin size={10} />
              {settings.address}
            </p>
          )}
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl px-5 py-5 shadow-sm border border-gray-50 space-y-5">
          {field("Store / Mall Name", <Store size={12} />,
            <input
              type="text"
              value={settings.name}
              onChange={(e) => setSettings((s) => ({ ...s, name: e.target.value }))}
              placeholder="e.g. FreshMart, City Mall"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />,
            "Shown on the home screen and printed on receipts"
          )}

          {field("Tagline", <FileText size={12} />,
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => setSettings((s) => ({ ...s, tagline: e.target.value }))}
              placeholder="e.g. Your Neighbourhood Supermart"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />,
            "Shown below the store name on the home screen"
          )}

          {field("Store Address", <MapPin size={12} />,
            <input
              type="text"
              value={settings.address}
              onChange={(e) => setSettings((s) => ({ ...s, address: e.target.value }))}
              placeholder="e.g. Ground Floor, City Mall, MG Road"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />,
            "Shown on the order receipt"
          )}

          {field("GST Number", <Hash size={12} />,
            <input
              type="text"
              value={settings.gstNumber}
              onChange={(e) => setSettings((s) => ({ ...s, gstNumber: e.target.value.toUpperCase() }))}
              placeholder="e.g. 27AAAAA0000A1Z5"
              maxLength={15}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-mono outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />,
            "Printed on tax receipts for customers"
          )}
        </div>

        <button
          onClick={handleSave}
          disabled={saving || !settings.name.trim()}
          className={`w-full rounded-2xl py-4 font-bold text-base flex items-center justify-center gap-2.5 shadow-lg transition-all active:scale-[0.98] disabled:opacity-60 ${
            saved
              ? "bg-green-500 shadow-green-500/30"
              : "bg-primary shadow-primary/30"
          }`}
        >
          {saving ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="text-white">Saving...</span>
            </>
          ) : saved ? (
            <>
              <Check size={20} className="text-white" />
              <span className="text-white">Saved!</span>
            </>
          ) : (
            <span className="text-white">Save Settings</span>
          )}
        </button>
      </div>
    </div>
  );
}
