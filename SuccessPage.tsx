import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { CheckCircle, Download, ShoppingBag, Timer } from "lucide-react";
import QRCode from "qrcode";
import { orderStorage, formatCurrency, formatDate } from "@/lib/storage";
import { Order } from "@/lib/types";

function useCountdown(endTime: Date) {
  const [remaining, setRemaining] = useState("");

  useEffect(() => {
    const update = () => {
      const diff = endTime.getTime() - Date.now();
      if (diff <= 0) { setRemaining("Expired"); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setRemaining(`${h}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [endTime]);

  return remaining;
}

export default function SuccessPage() {
  const [location, navigate] = useLocation();
  const qrRef = useRef<HTMLCanvasElement>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [qrExpiry] = useState(() => new Date(Date.now() + 2 * 60 * 60 * 1000));
  const countdown = useCountdown(qrExpiry);

  const orderId = new URLSearchParams(location.split("?")[1] || "").get("orderId") ||
    (() => { const orders = orderStorage.get(); return orders.length > 0 ? orders[0].id : ""; })();

  useEffect(() => {
    const found = orderStorage.findById(orderId);
    if (found) {
      setOrder(found);
    }
  }, [orderId]);

  useEffect(() => {
    if (!order || !qrRef.current) return;
    const qrData = JSON.stringify({
      orderId: order.id,
      amount: order.total,
      timestamp: order.timestamp,
      storeName: order.storeName,
      items: order.items.map((i) => ({ name: i.product.name, qty: i.quantity, price: i.product.price })),
      customerName: order.customerName,
      customerPhone: order.customerPhone,
    });
    QRCode.toCanvas(qrRef.current, qrData, {
      width: 220,
      margin: 2,
      color: { dark: "#111111", light: "#ffffff" },
    }).catch(() => {});
  }, [order]);

  const downloadReceipt = () => {
    if (!qrRef.current) return;
    const link = document.createElement("a");
    link.download = `receipt-${orderId}.png`;
    link.href = qrRef.current.toDataURL("image/png");
    link.click();
  };

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <div className="bg-white px-5 pt-12 pb-8 text-center border-b border-gray-100">
        <div className="flex justify-center mb-3">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
            <CheckCircle size={42} className="text-primary" strokeWidth={2} />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Payment Successful!</h1>
        <p className="text-gray-400 text-sm mt-1">Your order has been placed</p>
      </div>

      <div className="px-4 mt-5">
        <div className="bg-white rounded-2xl px-5 py-6 shadow-sm border border-gray-50 flex flex-col items-center">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Exit QR Code</p>
          <canvas ref={qrRef} className="rounded-xl border border-gray-100 shadow-sm" />
          <p className="text-sm text-gray-600 font-medium text-center mt-4">Show this QR to staff at exit gate</p>
          <div className="flex items-center gap-1.5 mt-2 bg-amber-50 rounded-full px-3 py-1.5">
            <Timer size={13} className="text-amber-500" />
            <p className="text-xs text-amber-600 font-semibold">Valid for {countdown}</p>
          </div>
        </div>
      </div>

      <div className="px-4 mt-4">
        <div className="bg-white rounded-2xl px-5 py-5 shadow-sm border border-gray-50">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Order Details</p>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Order ID</span>
              <span className="font-bold text-gray-800 text-xs">{order.id}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Date & Time</span>
              <span className="font-medium text-gray-700 text-xs">{formatDate(order.timestamp)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Store</span>
              <span className="font-medium text-gray-700">{order.storeName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Payment</span>
              <span className="font-medium text-gray-700">{order.paymentMethod}</span>
            </div>
          </div>

          <div className="border-t border-gray-100 mt-4 pt-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Items</p>
            <div className="space-y-1.5">
              {order.items.map(({ product, quantity }) => (
                <div key={product.barcode} className="flex justify-between text-sm">
                  <span className="text-gray-600">{product.name} ×{quantity}</span>
                  <span className="font-medium">{formatCurrency(product.price * quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 mt-3 pt-3 flex justify-between font-bold">
              <span className="text-gray-800">Total Paid</span>
              <span className="text-primary text-lg">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-3">
        <button
          onClick={downloadReceipt}
          className="w-full bg-white border border-gray-200 text-gray-700 rounded-2xl py-3.5 font-semibold flex items-center justify-center gap-2 shadow-sm"
        >
          <Download size={18} className="text-primary" />
          Download Receipt
        </button>
        <button
          onClick={() => navigate("/home")}
          className="w-full bg-primary text-white rounded-2xl py-4 font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/25"
        >
          <ShoppingBag size={18} />
          Start New Shopping
        </button>
      </div>
    </div>
  );
}
