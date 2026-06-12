import { useState } from "react";
import { useLocation } from "wouter";
import { ShoppingCart, Trash2, ScanLine, ChevronRight, ShoppingBag, Plus, Minus } from "lucide-react";
import { cartStorage, formatCurrency } from "@/lib/storage";
import BottomNav from "@/components/BottomNav";

export default function CartPage() {
  const [, navigate] = useLocation();
  const [cart, setCart] = useState(cartStorage.get());

  const updateQty = (barcode: string, qty: number) => {
    if (qty < 1) {
      cartStorage.removeItem(barcode);
    } else {
      cartStorage.updateQuantity(barcode, qty);
    }
    setCart(cartStorage.get());
  };

  const remove = (barcode: string) => {
    cartStorage.removeItem(barcode);
    setCart(cartStorage.get());
  };

  const subtotal = cart.reduce((sum, c) => sum + c.product.price * c.quantity, 0);
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal + tax;
  const itemCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-100 px-5 pt-12 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <ShoppingCart size={20} className="text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">My Cart</h1>
              <p className="text-xs text-gray-400 font-medium">0 items</p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center gap-5 px-8">
          <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center shadow-inner">
            <ShoppingBag size={44} className="text-gray-300" strokeWidth={1.5} />
          </div>
          <div className="text-center">
            <p className="font-bold text-gray-700 text-lg">Your cart is empty</p>
            <p className="text-gray-400 text-sm mt-1.5 leading-relaxed">Scan product barcodes to add<br />items to your cart</p>
          </div>
          <button
            onClick={() => navigate("/scanner")}
            className="bg-primary text-white rounded-2xl px-8 py-4 font-bold flex items-center gap-2.5 shadow-lg shadow-primary/30 active:scale-95 transition-transform"
          >
            <ScanLine size={18} strokeWidth={2.5} />
            Start Scanning
          </button>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-44">
      {/* Colored header */}
      <div className="bg-white border-b border-gray-100 px-5 pt-12 pb-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <ShoppingCart size={20} className="text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">My Cart</h1>
              <p className="text-xs text-gray-400 font-medium">{itemCount} {itemCount === 1 ? "item" : "items"}</p>
            </div>
          </div>
          <button
            onClick={() => navigate("/scanner")}
            className="flex items-center gap-1.5 bg-primary/10 text-primary rounded-xl px-3 py-2 text-xs font-bold"
          >
            <Plus size={13} />
            Add More
          </button>
        </div>
      </div>

      {/* Cart items */}
      <div className="px-4 mt-4 space-y-3">
        {cart.map(({ product, quantity }) => (
          <div key={product.barcode} className="bg-white rounded-2xl px-4 py-4 shadow-sm border border-gray-50">
            <div className="flex items-start gap-3">
              {/* Product color icon */}
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 text-xl">
                {product.name.includes("Milk") ? "🥛" :
                 product.name.includes("Bread") ? "🍞" :
                 product.name.includes("Rice") ? "🌾" :
                 product.name.includes("Oil") ? "🫙" :
                 product.name.includes("Tea") ? "🍵" :
                 product.name.includes("Coffee") ? "☕" :
                 product.name.includes("Salt") ? "🧂" :
                 product.name.includes("Sugar") ? "🍬" :
                 "🛒"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 text-sm leading-snug">{product.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{product.category} · {product.weight}</p>
                <p className="text-primary font-bold text-base mt-1.5">{formatCurrency(product.price)}</p>
              </div>
              <button
                onClick={() => remove(product.barcode)}
                className="w-8 h-8 rounded-xl bg-red-50 text-red-400 flex items-center justify-center flex-shrink-0 active:scale-90 transition-transform"
              >
                <Trash2 size={14} />
              </button>
            </div>

            {/* Qty controls */}
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
              <div className="flex items-center gap-1 bg-gray-50 rounded-xl p-1">
                <button
                  onClick={() => updateQty(product.barcode, quantity - 1)}
                  className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center shadow-sm active:scale-90 transition-transform"
                >
                  <Minus size={14} className="text-gray-600" />
                </button>
                <span className="w-8 text-center font-bold text-gray-800">{quantity}</span>
                <button
                  onClick={() => updateQty(product.barcode, quantity + 1)}
                  className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center shadow-sm active:scale-90 transition-transform"
                >
                  <Plus size={14} />
                </button>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400">Item total</p>
                <p className="font-bold text-gray-800 text-base">{formatCurrency(product.price * quantity)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Order summary */}
      <div className="px-4 mt-4">
        <div className="bg-white rounded-2xl px-5 py-5 shadow-sm border border-gray-50">
          <h3 className="font-bold text-gray-800 text-sm mb-4">Order Summary</h3>
          <div className="space-y-2.5">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal ({itemCount} items)</span>
              <span className="font-semibold text-gray-800">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">GST (5%)</span>
              <span className="font-semibold text-gray-800">{formatCurrency(tax)}</span>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
            <span className="font-bold text-gray-900 text-base">Total Payable</span>
            <span className="font-extrabold text-primary text-2xl">{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      {/* Sticky bottom CTA */}
      <div className="fixed bottom-[68px] left-1/2 -translate-x-1/2 w-full max-w-[390px] px-4 pt-3 pb-3 bg-white/95 backdrop-blur-md border-t border-gray-100 shadow-[0_-8px_24px_rgba(0,0,0,0.08)]">
        <button
          onClick={() => navigate("/payment")}
          className="w-full bg-primary text-white rounded-2xl py-4 text-base font-bold flex items-center justify-center gap-3 shadow-lg shadow-primary/30 active:scale-[0.98] transition-transform"
        >
          <span>Proceed to Payment</span>
          <span className="bg-white/20 rounded-lg px-2 py-0.5 text-sm font-bold">{formatCurrency(total)}</span>
          <ChevronRight size={18} />
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
