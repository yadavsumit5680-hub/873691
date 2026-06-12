import { useState } from "react";
import { useLocation } from "wouter";
import { ChevronDown, ChevronUp, ClipboardList, CheckCircle2, Clock, ScanLine } from "lucide-react";
import { orderStorage, formatCurrency, formatDate } from "@/lib/storage";
import { Order } from "@/lib/types";
import BottomNav from "@/components/BottomNav";

export default function OrdersPage() {
  const [, navigate] = useLocation();
  const [orders] = useState<Order[]>(orderStorage.get());
  const [expanded, setExpanded] = useState<string | null>(null);

  const toggle = (id: string) => setExpanded(expanded === id ? null : id);

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20 flex flex-col">
        <div className="bg-white border-b border-gray-100 px-5 pt-12 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <ClipboardList size={20} className="text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">My Orders</h1>
              <p className="text-xs text-gray-400 font-medium">All your purchases</p>
            </div>
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-5 px-8">
          <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center shadow-inner">
            <ClipboardList size={44} className="text-gray-300" strokeWidth={1.5} />
          </div>
          <div className="text-center">
            <p className="font-bold text-gray-700 text-lg">No orders yet</p>
            <p className="text-gray-400 text-sm mt-1.5 leading-relaxed">Complete a purchase and your<br />order history will appear here</p>
          </div>
          <button
            onClick={() => navigate("/scanner")}
            className="bg-primary text-white rounded-2xl px-8 py-4 font-bold flex items-center gap-2.5 shadow-lg shadow-primary/30 active:scale-95 transition-transform"
          >
            <ScanLine size={18} strokeWidth={2.5} />
            Start Shopping
          </button>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-5 pt-12 pb-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <ClipboardList size={20} className="text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">My Orders</h1>
              <p className="text-xs text-gray-400 font-medium">{orders.length} order{orders.length !== 1 ? "s" : ""}</p>
            </div>
          </div>
          <div className="bg-primary/10 rounded-xl px-3 py-1.5">
            <p className="text-primary font-bold text-sm">{orders.length}</p>
          </div>
        </div>
      </div>

      {/* Summary strip */}
      <div className="mx-4 mt-4 bg-primary rounded-2xl px-5 py-4 flex items-center justify-between">
        <div>
          <p className="text-white/70 text-xs font-medium">Total Spent</p>
          <p className="text-white font-extrabold text-2xl mt-0.5">
            {formatCurrency(orders.reduce((s, o) => s + o.total, 0))}
          </p>
        </div>
        <div className="text-right">
          <p className="text-white/70 text-xs font-medium">Verified</p>
          <p className="text-white font-bold text-lg mt-0.5">
            {orders.filter(o => o.status === "verified").length}/{orders.length}
          </p>
        </div>
      </div>

      {/* Order cards */}
      <div className="px-4 mt-4 space-y-3">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-2xl shadow-sm border border-gray-50 overflow-hidden"
          >
            <button
              className="w-full px-4 py-4 flex items-center gap-3 text-left"
              onClick={() => toggle(order.id)}
            >
              {/* Status icon */}
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                order.status === "verified" ? "bg-green-50" : "bg-amber-50"
              }`}>
                {order.status === "verified"
                  ? <CheckCircle2 size={22} className="text-green-500" />
                  : <Clock size={22} className="text-amber-500" />
                }
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-800 text-sm">{order.id}</p>
                <p className="text-xs text-gray-400 mt-0.5">{formatDate(order.timestamp)}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    order.status === "verified"
                      ? "bg-green-50 text-green-600"
                      : "bg-amber-50 text-amber-600"
                  }`}>
                    {order.status === "verified" ? "✓ Verified" : "⏳ Pending"}
                  </span>
                  <span className="text-xs text-gray-400">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</span>
                </div>
              </div>

              <div className="text-right flex-shrink-0">
                <p className="font-extrabold text-primary text-base">{formatCurrency(order.total)}</p>
                <div className="flex items-center justify-end mt-1.5">
                  {expanded === order.id
                    ? <ChevronUp size={16} className="text-gray-400" />
                    : <ChevronDown size={16} className="text-gray-400" />
                  }
                </div>
              </div>
            </button>

            {expanded === order.id && (
              <div className="px-4 pb-4 border-t border-gray-50">
                <div className="mt-3 bg-gray-50 rounded-xl px-4 py-3 space-y-1.5">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Items</p>
                  {order.items.map(({ product, quantity }) => (
                    <div key={product.barcode} className="flex justify-between text-sm">
                      <span className="text-gray-700">{product.name} <span className="text-gray-400">×{quantity}</span></span>
                      <span className="font-semibold text-gray-800">{formatCurrency(product.price * quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 space-y-1.5">
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>GST 5%</span><span>{formatCurrency(order.tax)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-gray-800 text-sm pt-1 border-t border-gray-100">
                    <span>Total</span><span className="text-primary">{formatCurrency(order.total)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>Payment</span><span className="font-medium text-gray-600">{order.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Store</span><span className="font-medium text-gray-600">{order.storeName}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <BottomNav />
    </div>
  );
}
