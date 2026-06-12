import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { ChevronDown, ChevronUp, Lock, CreditCard, Smartphone, Building2, Banknote, CheckCircle } from "lucide-react";
import QRCode from "qrcode";
import { cartStorage, orderStorage, generateOrderId, formatCurrency, userProfileStorage, storeSettingsStorage } from "@/lib/storage";

type PaymentMethod = "upi" | "card" | "netbanking" | "cash";

export default function PaymentPage() {
  const [, navigate] = useLocation();
  const [cart] = useState(cartStorage.get());
  const [method, setMethod] = useState<PaymentMethod>("upi");
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({ number: "", expiry: "", cvv: "" });
  const [paying, setPaying] = useState(false);
  const [success, setSuccess] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const upiQrRef = useRef<HTMLCanvasElement>(null);

  const subtotal = cart.reduce((s, c) => s + c.product.price * c.quantity, 0);
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal + tax;

  useEffect(() => {
    if (upiQrRef.current) {
      QRCode.toCanvas(upiQrRef.current, "upi://pay?pa=freshmart@okicici&pn=FreshMart&am=" + total.toFixed(2), {
        width: 180,
        margin: 1,
        color: { dark: "#1a1a1a", light: "#ffffff" },
      }).catch(() => {});
    }
  }, [method, total]);

  const handlePay = async () => {
    setPaying(true);
    await new Promise((r) => setTimeout(r, 2000));
    setPaying(false);
    setSuccess(true);
    setConfetti(true);

    const orderId = generateOrderId();
    const profile = userProfileStorage.get();
    const store = storeSettingsStorage.get();
    const order = {
      id: orderId,
      items: cart,
      subtotal,
      tax,
      total,
      paymentMethod: method === "upi" ? "UPI" : method === "card" ? "Credit/Debit Card" : method === "netbanking" ? "Net Banking" : "Cash at Counter",
      timestamp: new Date().toISOString(),
      storeName: store.name,
      status: "pending" as const,
      customerName: profile?.name,
      customerPhone: profile?.phone,
    };
    orderStorage.add(order);
    cartStorage.clear();

    setTimeout(() => {
      setConfetti(false);
      navigate(`/success?orderId=${orderId}`);
    }, 2200);
  };

  if (cart.length === 0 && !success) {
    navigate("/cart");
    return null;
  }

  const methods: { id: PaymentMethod; icon: typeof Smartphone; label: string; sub: string }[] = [
    { id: "upi", icon: Smartphone, label: "UPI", sub: "Google Pay / PhonePe / Paytm" },
    { id: "card", icon: CreditCard, label: "Credit / Debit Card", sub: "Visa, Mastercard, RuPay" },
    { id: "netbanking", icon: Building2, label: "Net Banking", sub: "All major banks supported" },
    { id: "cash", icon: Banknote, label: "Cash at Counter", sub: "Pay at the billing desk" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-8 relative">
      {confetti && (
        <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
          {Array.from({ length: 60 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-20px`,
                width: `${Math.random() * 10 + 6}px`,
                height: `${Math.random() * 10 + 6}px`,
                backgroundColor: ["#22C55E", "#3B82F6", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"][Math.floor(Math.random() * 6)],
                borderRadius: Math.random() > 0.5 ? "50%" : "0",
                animationDuration: `${Math.random() * 1.5 + 1}s`,
                animationDelay: `${Math.random() * 0.5}s`,
              }}
            />
          ))}
        </div>
      )}

      {paying && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center shadow-2xl">
            <svg className="animate-spin h-8 w-8 text-primary" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
          <p className="text-white font-semibold">Processing payment...</p>
        </div>
      )}

      <div className="bg-white border-b border-gray-100 px-5 pt-12 pb-4">
        <h1 className="text-xl font-bold text-gray-900">Payment</h1>
      </div>

      <div className="px-4 mt-4">
        <button
          onClick={() => setSummaryOpen(!summaryOpen)}
          className="w-full bg-white rounded-2xl px-4 py-4 flex items-center justify-between shadow-sm border border-gray-50"
        >
          <div className="text-left">
            <p className="text-xs text-gray-400 font-medium">Total Amount</p>
            <p className="text-2xl font-bold text-primary mt-0.5">{formatCurrency(total)}</p>
          </div>
          <div className="flex items-center gap-2 text-gray-400 text-xs">
            <span>{cart.length} items</span>
            {summaryOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </button>

        {summaryOpen && (
          <div className="bg-white rounded-2xl px-4 py-3 mt-1 shadow-sm border border-gray-50">
            {cart.map(({ product, quantity }) => (
              <div key={product.barcode} className="flex justify-between text-sm py-1">
                <span className="text-gray-600">{product.name} ×{quantity}</span>
                <span className="font-medium">₹{(product.price * quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="border-t border-gray-100 mt-1 pt-2 space-y-1">
              <div className="flex justify-between text-xs text-gray-400">
                <span>Subtotal</span><span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>GST 5%</span><span>{formatCurrency(tax)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 mt-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Payment Method</p>
        <div className="space-y-2">
          {methods.map(({ id, icon: Icon, label, sub }) => (
            <button
              key={id}
              onClick={() => setMethod(id)}
              className={`w-full bg-white rounded-2xl px-4 py-4 flex items-center gap-3 shadow-sm border transition-all ${
                method === id ? "border-primary ring-2 ring-primary/20" : "border-gray-50"
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${method === id ? "bg-primary" : "bg-gray-100"}`}>
                <Icon size={18} className={method === id ? "text-white" : "text-gray-500"} />
              </div>
              <div className="text-left flex-1">
                <p className={`font-semibold text-sm ${method === id ? "text-primary" : "text-gray-800"}`}>{label}</p>
                <p className="text-xs text-gray-400">{sub}</p>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${method === id ? "border-primary" : "border-gray-300"}`}>
                {method === id && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
              </div>
            </button>
          ))}
        </div>
      </div>

      {method === "upi" && (
        <div className="px-4 mt-4">
          <div className="bg-white rounded-2xl px-4 py-5 shadow-sm border border-gray-50">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">UPI Payment</p>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="Enter your UPI ID (e.g. name@okicici)"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <div className="flex flex-col items-center mt-4">
              <p className="text-xs text-gray-400 mb-3">Or scan to pay</p>
              <canvas ref={upiQrRef} className="rounded-xl border border-gray-100" />
              <p className="text-xs text-gray-400 mt-2">freshmart@okicici</p>
            </div>
          </div>
        </div>
      )}

      {method === "card" && (
        <div className="px-4 mt-4">
          <div className="bg-white rounded-2xl px-4 py-5 shadow-sm border border-gray-50 space-y-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Card Details</p>
            <input
              type="text"
              value={card.number}
              onChange={(e) => setCard({ ...card, number: e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim() })}
              placeholder="Card Number"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
              maxLength={19}
            />
            <div className="flex gap-3">
              <input
                type="text"
                value={card.expiry}
                onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                placeholder="MM/YY"
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                maxLength={5}
              />
              <input
                type="password"
                value={card.cvv}
                onChange={(e) => setCard({ ...card, cvv: e.target.value.slice(0, 3) })}
                placeholder="CVV"
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                maxLength={3}
              />
            </div>
          </div>
        </div>
      )}

      {method === "netbanking" && (
        <div className="px-4 mt-4">
          <div className="bg-white rounded-2xl px-4 py-5 shadow-sm border border-gray-50">
            <p className="text-xs text-gray-500 text-center">You will be redirected to your bank's secure portal to complete the payment.</p>
          </div>
        </div>
      )}

      {method === "cash" && (
        <div className="px-4 mt-4">
          <div className="bg-amber-50 border border-amber-100 rounded-2xl px-4 py-4">
            <p className="text-sm text-amber-700 font-medium">Please proceed to the billing counter to make the cash payment.</p>
          </div>
        </div>
      )}

      <div className="px-4 mt-6">
        <button
          onClick={handlePay}
          disabled={paying}
          className="w-full bg-primary text-white rounded-2xl py-4 font-bold text-base shadow-lg shadow-primary/25 disabled:opacity-70"
        >
          Pay {formatCurrency(total)} Now
        </button>
        <div className="flex items-center justify-center gap-1.5 mt-3">
          <Lock size={13} className="text-gray-400" />
          <p className="text-xs text-gray-400 font-medium">100% Secure Payment</p>
        </div>
      </div>
    </div>
  );
}
