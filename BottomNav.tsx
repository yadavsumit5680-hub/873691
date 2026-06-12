import { useLocation } from "wouter";
import { Home, ScanLine, ShoppingCart, ClipboardList } from "lucide-react";
import { cartStorage } from "@/lib/storage";

export default function BottomNav() {
  const [location, navigate] = useLocation();
  const cart = cartStorage.get();
  const itemCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  const isActive = (path: string) =>
    location === path || (path === "/home" && location === "/");

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] bg-white/95 backdrop-blur-md border-t border-gray-100 z-50 shadow-[0_-4px_24px_rgba(0,0,0,0.08)]">
      <div className="flex items-end justify-around h-[68px] px-2">
        {/* Home */}
        <button
          onClick={() => navigate("/home")}
          className="flex flex-col items-center gap-1 flex-1 pb-3 pt-2"
        >
          <Home
            size={22}
            className={isActive("/home") ? "text-primary" : "text-gray-400"}
            strokeWidth={isActive("/home") ? 2.5 : 1.8}
          />
          <span className={`text-[10px] font-semibold ${isActive("/home") ? "text-primary" : "text-gray-400"}`}>
            Home
          </span>
        </button>

        {/* Scan — FAB style */}
        <button
          onClick={() => navigate("/scanner")}
          className="flex flex-col items-center flex-1 relative"
          style={{ marginTop: "-18px" }}
        >
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform active:scale-90 ${
            isActive("/scanner")
              ? "bg-primary shadow-primary/40"
              : "bg-primary shadow-primary/30"
          }`}>
            <ScanLine size={24} className="text-white" strokeWidth={2.2} />
          </div>
          <span className={`text-[10px] font-semibold mt-1 mb-2 ${isActive("/scanner") ? "text-primary" : "text-gray-500"}`}>
            Scan
          </span>
        </button>

        {/* Cart */}
        <button
          onClick={() => navigate("/cart")}
          className="flex flex-col items-center gap-1 flex-1 pb-3 pt-2 relative"
        >
          <div className="relative">
            <ShoppingCart
              size={22}
              className={isActive("/cart") ? "text-primary" : "text-gray-400"}
              strokeWidth={isActive("/cart") ? 2.5 : 1.8}
            />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary text-white text-[9px] font-bold rounded-full min-w-[15px] h-[15px] flex items-center justify-center px-0.5 shadow">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </div>
          <span className={`text-[10px] font-semibold ${isActive("/cart") ? "text-primary" : "text-gray-400"}`}>
            Cart
          </span>
        </button>

        {/* Orders */}
        <button
          onClick={() => navigate("/orders")}
          className="flex flex-col items-center gap-1 flex-1 pb-3 pt-2"
        >
          <ClipboardList
            size={22}
            className={isActive("/orders") ? "text-primary" : "text-gray-400"}
            strokeWidth={isActive("/orders") ? 2.5 : 1.8}
          />
          <span className={`text-[10px] font-semibold ${isActive("/orders") ? "text-primary" : "text-gray-400"}`}>
            Orders
          </span>
        </button>
      </div>

      {/* Safe area spacer for phones with home indicator */}
      <div className="h-safe-bottom bg-white" />
    </nav>
  );
}
