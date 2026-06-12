import { useState } from "react";
import { useLocation } from "wouter";
import { User, Phone, ArrowRight, ShoppingBag, CheckCircle } from "lucide-react";
import { userProfileStorage, storeSettingsStorage } from "@/lib/storage";

export default function UserLoginPage() {
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [loading, setLoading] = useState(false);
  const store = storeSettingsStorage.get();

  const validate = () => {
    const e: typeof errors = {};
    if (!name.trim() || name.trim().length < 2) e.name = "Enter your full name (min 2 chars)";
    const digits = phone.replace(/\D/g, "");
    if (digits.length !== 10) e.phone = "Enter a valid 10-digit mobile number";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    userProfileStorage.set({
      name: name.trim(),
      phone: phone.replace(/\D/g, ""),
      createdAt: new Date().toISOString(),
    });
    navigate("/home");
  };

  const continueAsGuest = () => navigate("/home");

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Hero */}
      <div className="bg-primary px-6 pt-16 pb-10 relative overflow-hidden flex flex-col items-center text-center">
        <div className="absolute top-[-60px] right-[-60px] w-44 h-44 rounded-full bg-white/10" />
        <div className="absolute bottom-[-30px] left-[-30px] w-28 h-28 rounded-full bg-white/10" />
        <div className="w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center mb-5 relative">
          <ShoppingBag size={36} className="text-white" strokeWidth={2} />
        </div>
        <h1 className="text-white text-2xl font-extrabold relative">{store.name}</h1>
        <p className="text-white/70 text-sm mt-1 relative">{store.tagline}</p>
        <div className="mt-5 bg-white/15 rounded-2xl px-5 py-3 relative w-full border border-white/20">
          <p className="text-white font-semibold text-sm">Welcome! Let's get started</p>
          <p className="text-white/70 text-xs mt-0.5">Sign in to enjoy personalised shopping</p>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 px-5 pt-6">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 px-5 py-6">
          <h2 className="font-bold text-gray-900 text-lg mb-5">Create your profile</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: undefined })); }}
                  placeholder="Enter your name"
                  autoComplete="name"
                  className={`w-full bg-gray-50 border rounded-xl pl-10 pr-4 py-3.5 text-sm font-medium text-gray-800 outline-none transition-all ${
                    errors.name ? "border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-100" : "border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20"
                  }`}
                />
              </div>
              {errors.name && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.name}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Mobile Number</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                  <span className="text-gray-500 text-sm font-semibold">🇮🇳 +91</span>
                  <div className="w-px h-4 bg-gray-300" />
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                    setPhone(digits);
                    setErrors((p) => ({ ...p, phone: undefined }));
                  }}
                  placeholder="10-digit mobile number"
                  autoComplete="tel"
                  className={`w-full bg-gray-50 border rounded-xl pl-[88px] pr-4 py-3.5 text-sm font-medium text-gray-800 outline-none transition-all ${
                    errors.phone ? "border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-100" : "border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20"
                  }`}
                />
              </div>
              {errors.phone && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.phone}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white rounded-2xl py-4 font-bold text-base shadow-lg shadow-primary/30 flex items-center justify-center gap-2.5 disabled:opacity-70 active:scale-[0.98] transition-transform mt-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Setting up...
                </>
              ) : (
                <>
                  Start Shopping
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Benefits */}
        <div className="mt-4 space-y-2">
          {[
            { icon: "⚡", text: "Faster checkout with saved profile" },
            { icon: "📋", text: "Access your full order history" },
            { icon: "🔒", text: "Your data stays on this device" },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3 px-2">
              <span className="text-base">{icon}</span>
              <p className="text-xs text-gray-500 font-medium">{text}</p>
            </div>
          ))}
        </div>

        <button
          onClick={continueAsGuest}
          className="w-full mt-5 py-3 text-gray-400 text-sm font-semibold text-center"
        >
          Continue as Guest →
        </button>
      </div>
    </div>
  );
}
