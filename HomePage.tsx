import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ScanLine, CreditCard, QrCode, Shield, ChevronRight, Package, Zap, User, LogOut } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { cartStorage, orderStorage, userProfileStorage, storeSettingsStorage } from "@/lib/storage";

export default function HomePage() {
  const [, navigate] = useLocation();
  const [now, setNow] = useState(new Date());
  const [profile] = useState(userProfileStorage.get());
  const [store] = useState(storeSettingsStorage.get());
  const cartCount = cartStorage.get().reduce((s, c) => s + c.quantity, 0);
  const orderCount = orderStorage.get().length;

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
  const dateStr = now.toLocaleDateString("en-IN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });

  const steps = [
    { icon: ScanLine, label: "Scan items", desc: "Point camera at any barcode" },
    { icon: Package, label: "Review cart", desc: "Adjust quantities freely" },
    { icon: CreditCard, label: "Pay instantly", desc: "UPI, card, net banking or cash" },
    { icon: QrCode, label: "Show QR & exit", desc: "Staff verify at the gate" },
  ];

  const handleLogout = () => {
    userProfileStorage.clear();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Hero header */}
      <div className="bg-primary px-5 pt-12 pb-6 relative overflow-hidden">
        <div className="absolute top-[-60px] right-[-60px] w-44 h-44 rounded-full bg-white/10" />
        <div className="absolute bottom-[-30px] left-[-30px] w-28 h-28 rounded-full bg-white/10" />
        <div className="absolute top-8 right-20 w-8 h-8 rounded-full bg-white/10" />

        <div className="flex items-start justify-between relative">
          <div className="flex-1 min-w-0 pr-3">
            <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">Welcome to</p>
            <h1 className="text-white text-3xl font-extrabold mt-0.5 tracking-tight truncate">{store.name}</h1>
            <p className="text-white/70 text-xs font-medium mt-0.5">{store.tagline}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => navigate("/staff")}
              className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold rounded-xl px-2.5 py-2 border border-white/30"
            >
              <Shield size={12} />
              Staff
            </button>
          </div>
        </div>

        {/* User greeting + live clock */}
        <div className="mt-4 bg-white/15 rounded-2xl px-4 py-3 flex items-center justify-between border border-white/10">
          <div>
            {profile ? (
              <>
                <p className="text-white font-bold text-sm">Hi, {profile.name.split(" ")[0]}! 👋</p>
                <p className="text-white/60 text-xs mt-0.5">{timeStr} · {dateStr}</p>
              </>
            ) : (
              <>
                <p className="text-white font-bold text-xl tracking-tight">{timeStr}</p>
                <p className="text-white/70 text-xs mt-0.5">{dateStr}</p>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span className="text-white/70 text-xs font-medium">Live</span>
            </div>
            {profile && (
              <button
                onClick={handleLogout}
                className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center"
                title="Logout"
              >
                <LogOut size={12} className="text-white" />
              </button>
            )}
          </div>
        </div>

        {/* User profile pill */}
        {profile && (
          <div className="mt-2.5 flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-white/30 flex items-center justify-center">
              <User size={12} className="text-white" />
            </div>
            <p className="text-white/70 text-xs font-medium">+91 {profile.phone.replace(/(\d{5})(\d{5})/, "$1 $2")}</p>
          </div>
        )}
      </div>

      {/* Quick stats */}
      {(cartCount > 0 || orderCount > 0) && (
        <div className="px-4 mt-4 grid grid-cols-2 gap-3">
          {cartCount > 0 && (
            <button
              onClick={() => navigate("/cart")}
              className="bg-primary/10 border border-primary/20 rounded-2xl px-4 py-3 flex items-center justify-between"
            >
              <div>
                <p className="text-primary font-bold text-xl">{cartCount}</p>
                <p className="text-primary/70 text-xs font-medium">Items in cart</p>
              </div>
              <ChevronRight size={16} className="text-primary/60" />
            </button>
          )}
          {orderCount > 0 && (
            <button
              onClick={() => navigate("/orders")}
              className="bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3 flex items-center justify-between"
            >
              <div>
                <p className="text-blue-600 font-bold text-xl">{orderCount}</p>
                <p className="text-blue-500/70 text-xs font-medium">Past orders</p>
              </div>
              <ChevronRight size={16} className="text-blue-400" />
            </button>
          )}
        </div>
      )}

      {/* No profile nudge */}
      {!profile && (
        <div className="px-4 mt-4">
          <button
            onClick={() => navigate("/login")}
            className="w-full bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3.5 flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
              <User size={18} className="text-blue-500" />
            </div>
            <div className="text-left flex-1">
              <p className="font-semibold text-blue-700 text-sm">Set up your profile</p>
              <p className="text-blue-400 text-xs mt-0.5">Get personalised shopping & order history</p>
            </div>
            <ChevronRight size={16} className="text-blue-400" />
          </button>
        </div>
      )}

      {/* Primary CTA */}
      <div className="px-4 mt-4">
        <button
          onClick={() => navigate("/scanner")}
          className="w-full bg-primary text-white rounded-2xl py-5 text-base font-bold flex items-center justify-center gap-3 shadow-xl shadow-primary/30 active:scale-[0.98] transition-transform"
        >
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
            <ScanLine size={20} strokeWidth={2.5} />
          </div>
          <span className="text-lg">Start Shopping</span>
          <ChevronRight size={18} className="text-white/70 ml-auto" />
        </button>
      </div>

      {/* Trust badges */}
      <div className="px-4 mt-4">
        <div className="bg-white rounded-2xl px-5 py-4 flex items-center justify-around shadow-sm border border-gray-50">
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Zap size={16} className="text-primary" />
            </div>
            <p className="text-[10px] font-semibold text-gray-500">Fast Checkout</p>
          </div>
          <div className="w-px h-8 bg-gray-100" />
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
              <CreditCard size={16} className="text-blue-500" />
            </div>
            <p className="text-[10px] font-semibold text-gray-500">Secure Pay</p>
          </div>
          <div className="w-px h-8 bg-gray-100" />
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
              <QrCode size={16} className="text-amber-500" />
            </div>
            <p className="text-[10px] font-semibold text-gray-500">QR Exit Pass</p>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="px-4 mt-6">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">How it works</p>
        <div className="space-y-2">
          {steps.map(({ icon: Icon, label, desc }, i) => (
            <div key={i} className="bg-white rounded-2xl px-4 py-4 flex items-center gap-4 shadow-sm border border-gray-50">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 relative">
                <Icon size={18} className="text-primary" strokeWidth={2} />
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {i + 1}
                </span>
              </div>
              <div>
                <p className="font-semibold text-gray-800 text-sm">{label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
