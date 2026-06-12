import { useState } from "react";
import { useLocation } from "wouter";
import { ScanLine, LogOut, ShoppingCart, DollarSign, CheckCircle2, XCircle, AlertTriangle, Package, Settings, ChevronRight } from "lucide-react";
import { orderStorage, flaggedStorage, staffSessionStorage, storeSettingsStorage, formatCurrency, formatDate } from "@/lib/storage";
import { getAllProducts } from "@/lib/products";
import { Order } from "@/lib/types";

export default function StaffDashboardPage() {
  const [, navigate] = useLocation();
  const [orders] = useState<Order[]>(orderStorage.get());
  const [flagged] = useState(flaggedStorage.get());
  const [session] = useState(staffSessionStorage.get());
  const [store] = useState(storeSettingsStorage.get());
  const customProductCount = getAllProducts().filter((p) => p.custom).length;

  const verified = orders.filter((o) => o.status === "verified");
  const totalRevenue = verified.reduce((s, o) => s + o.total, 0);

  const handleLogout = () => {
    staffSessionStorage.clear();
    navigate("/staff");
  };

  const stats = [
    { icon: ShoppingCart, label: "Transactions", value: orders.length.toString(), color: "bg-blue-50 text-blue-600" },
    { icon: DollarSign, label: "Revenue", value: formatCurrency(totalRevenue), color: "bg-green-50 text-primary" },
    { icon: CheckCircle2, label: "Verified", value: verified.length.toString(), color: "bg-primary/10 text-primary" },
    { icon: XCircle, label: "Flagged", value: flagged.length.toString(), color: "bg-red-50 text-red-500" },
  ];

  const quickActions = [
    {
      icon: ScanLine,
      label: "Scan Customer QR",
      desc: "Verify exit QR codes",
      color: "bg-primary",
      textColor: "text-white",
      path: "/staff/scan",
      primary: true,
    },
    {
      icon: AlertTriangle,
      label: "Exception Panel",
      desc: `${flagged.length} open issue${flagged.length !== 1 ? "s" : ""}`,
      color: "bg-white border border-gray-100",
      textColor: "text-gray-700",
      iconColor: "text-amber-500",
      path: "/staff/exceptions",
      badge: flagged.filter(f => f.status === "open").length,
    },
    {
      icon: Package,
      label: "Product Catalogue",
      desc: `${getAllProducts().length} products · ${customProductCount} custom`,
      color: "bg-white border border-gray-100",
      textColor: "text-gray-700",
      iconColor: "text-blue-500",
      path: "/staff/products",
    },
    {
      icon: Settings,
      label: "Store Settings",
      desc: `${store.name}`,
      color: "bg-white border border-gray-100",
      textColor: "text-gray-700",
      iconColor: "text-purple-500",
      path: "/staff/settings",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className="bg-primary px-5 pt-12 pb-6 relative overflow-hidden">
        <div className="absolute top-[-40px] right-[-40px] w-32 h-32 rounded-full bg-white/10" />
        <div className="absolute bottom-[-20px] left-[-20px] w-20 h-20 rounded-full bg-white/10" />
        <div className="flex items-center justify-between relative">
          <div>
            <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">{store.name}</p>
            <h1 className="text-white text-xl font-extrabold mt-0.5">Staff Panel</h1>
            {session && (
              <p className="text-white/60 text-xs mt-0.5">Logged in as <span className="font-semibold text-white/80">{session.username}</span></p>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 bg-white/15 text-white rounded-xl px-3 py-2 text-sm font-medium border border-white/20"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="px-4 mt-4 grid grid-cols-4 gap-2">
        {stats.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="bg-white rounded-2xl px-2 py-3 shadow-sm border border-gray-50 flex flex-col items-center text-center">
            <div className={`w-8 h-8 rounded-xl ${color} flex items-center justify-center mb-2`}>
              <Icon size={15} />
            </div>
            <p className="text-sm font-bold text-gray-800 leading-tight">{value}</p>
            <p className="text-[9px] text-gray-400 font-medium mt-0.5 leading-snug">{label}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="px-4 mt-5 space-y-2.5">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Quick Actions</p>
        {quickActions.map(({ icon: Icon, label, desc, color, textColor, iconColor, path, badge, primary }) => (
          <button
            key={path}
            onClick={() => navigate(path)}
            className={`w-full ${color} rounded-2xl px-4 py-4 flex items-center gap-3 shadow-sm ${primary ? "shadow-primary/25" : ""} active:scale-[0.98] transition-transform`}
          >
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${primary ? "bg-white/20" : "bg-gray-50"}`}>
              <Icon size={20} className={primary ? "text-white" : iconColor || "text-gray-500"} strokeWidth={primary ? 2.5 : 2} />
            </div>
            <div className="flex-1 text-left">
              <p className={`font-bold text-sm ${textColor}`}>{label}</p>
              <p className={`text-xs mt-0.5 ${primary ? "text-white/70" : "text-gray-400"}`}>{desc}</p>
            </div>
            <div className="flex items-center gap-2">
              {badge !== undefined && badge > 0 && (
                <span className="bg-amber-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">{badge}</span>
              )}
              <ChevronRight size={16} className={primary ? "text-white/70" : "text-gray-300"} />
            </div>
          </button>
        ))}
      </div>

      {/* Recent transactions */}
      <div className="px-4 mt-6">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Recent Transactions</p>
        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl px-4 py-8 text-center shadow-sm border border-gray-50">
            <p className="text-gray-400 text-sm">No transactions yet</p>
            <p className="text-gray-300 text-xs mt-1">Orders will appear once customers complete purchases</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-50 overflow-hidden">
            {orders.slice(0, 8).map((order, i) => (
              <div key={order.id} className={`px-4 py-3.5 flex items-center justify-between ${i > 0 ? "border-t border-gray-50" : ""}`}>
                <div>
                  <p className="font-bold text-gray-800 text-xs">{order.id}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{formatDate(order.timestamp)}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800 text-sm">{formatCurrency(order.total)}</p>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    order.status === "verified"
                      ? "bg-green-50 text-green-600"
                      : "bg-amber-50 text-amber-600"
                  }`}>
                    {order.status === "verified" ? "✓ Verified" : "⏳ Pending"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
