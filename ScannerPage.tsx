import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { ShoppingCart, X, Plus, Minus, Search, AlertCircle, TrendingUp, ChevronRight } from "lucide-react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { findProductByBarcode, searchProducts, getAllProducts, getCategoryIcon } from "@/lib/products";
import { cartStorage } from "@/lib/storage";
import { Product } from "@/lib/types";
import BottomNav from "@/components/BottomNav";

const POPULAR_CATEGORIES = ["Dairy", "Snacks", "Beverages", "Bakery", "Grocery"];

export default function ScannerPage() {
  const [, navigate] = useLocation();
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [cartCount, setCartCount] = useState(() =>
    cartStorage.get().reduce((s, c) => s + c.quantity, 0)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [scanning, setScanning] = useState(true);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  // Suggestions when no query entered yet
  const allProducts = getAllProducts();
  const popularProducts = POPULAR_CATEGORIES.flatMap((cat) =>
    allProducts.filter((p) => p.category === cat).slice(0, 2)
  ).slice(0, 8);

  useEffect(() => {
    if (!scanning) return;

    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },
      false
    );

    scanner.render(
      (decodedText) => {
        handleBarcodeScan(decodedText);
        scanner.clear().catch(() => {});
        setScanning(false);
      },
      () => {}
    );

    scannerRef.current = scanner;

    return () => {
      scanner.clear().catch(() => {});
    };
  }, [scanning]);

  const handleBarcodeScan = (barcode: string) => {
    const product = findProductByBarcode(barcode.trim());
    if (product) {
      setScannedProduct(product);
      setQuantity(1);
      setError("");
    } else {
      setError("Product not found. Try again or search manually.");
      setTimeout(() => setError(""), 3000);
    }
  };

  const handleSearch = (q: string) => {
    setSearchQuery(q);
    setSearchResults(q.trim() ? searchProducts(q) : []);
  };

  const selectProduct = (product: Product) => {
    setScannedProduct(product);
    setQuantity(1);
    setShowSearch(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const addToCart = () => {
    if (!scannedProduct) return;
    cartStorage.addItem({ product: scannedProduct, quantity });
    setCartCount(cartStorage.get().reduce((s, c) => s + c.quantity, 0));
    setScannedProduct(null);
    setQuantity(1);
    setScanning(true);
  };

  const scanAgain = () => {
    setScannedProduct(null);
    setQuantity(1);
    setScanning(true);
  };

  // Group search results by category for nicer display
  const grouped = searchResults.reduce<Record<string, Product[]>>((acc, p) => {
    if (!acc[p.category]) acc[p.category] = [];
    acc[p.category].push(p);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-black flex flex-col relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 pt-12 pb-4">
        <button
          onClick={() => navigate("/home")}
          className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center"
        >
          <X size={20} className="text-white" />
        </button>
        <p className="text-white font-semibold text-sm">Scan Product</p>
        <button
          onClick={() => navigate("/cart")}
          className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center relative"
        >
          <ShoppingCart size={20} className="text-white" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      <div className="absolute top-24 left-0 right-0 z-10 flex flex-col items-center">
        <p className="text-white/80 text-sm font-medium mb-4">Align barcode within the frame</p>
      </div>

      <div
        id="qr-reader"
        className="absolute inset-0 w-full"
        style={{ zIndex: scanning ? 1 : -1 }}
      />

      {scanning && (
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
          <div className="relative w-[250px] h-[250px]">
            <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-primary rounded-tl-xl" />
            <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-primary rounded-tr-xl" />
            <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-primary rounded-bl-xl" />
            <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-primary rounded-br-xl" />
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-primary/70 animate-scan-line" />
          </div>
        </div>
      )}

      {error && (
        <div className="absolute top-32 left-4 right-4 z-30 bg-red-500/90 text-white rounded-xl px-4 py-3 flex items-center gap-2 backdrop-blur-sm">
          <AlertCircle size={18} />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {scanning && (
        <div className="absolute bottom-24 left-4 right-4 z-20">
          <button
            onClick={() => { setShowSearch(true); setScanning(false); }}
            className="w-full bg-white/15 backdrop-blur-sm text-white rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-2 border border-white/20"
          >
            <Search size={16} />
            Search Product Manually
          </button>
        </div>
      )}

      {/* ── SEARCH PANEL ── */}
      {showSearch && !scannedProduct && (
        <div className="absolute inset-0 bg-gray-50 z-30 flex flex-col">
          {/* Search header */}
          <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-4 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <button
                onClick={() => { setShowSearch(false); setScanning(true); setSearchQuery(""); setSearchResults([]); }}
                className="text-gray-500"
              >
                <X size={20} />
              </button>
              <h2 className="font-bold text-gray-800">Search Products</h2>
            </div>
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search by name, category or barcode..."
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-10 pr-10 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              {searchQuery && (
                <button
                  onClick={() => handleSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pb-4">
            {/* Suggestions (when no query) */}
            {!searchQuery && (
              <div className="px-4 pt-4">
                <div className="flex items-center gap-1.5 mb-3">
                  <TrendingUp size={13} className="text-primary" />
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Popular Products</p>
                </div>
                <div className="space-y-2">
                  {popularProducts.map((product) => (
                    <button
                      key={product.barcode}
                      onClick={() => selectProduct(product)}
                      className="w-full bg-white rounded-2xl px-4 py-3.5 flex items-center gap-3 shadow-sm border border-gray-50 text-left active:scale-[0.98] transition-transform"
                    >
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 text-lg">
                        {getCategoryIcon(product.category)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 text-sm truncate">{product.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{product.category} · {product.weight}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-primary text-sm">₹{product.price}</p>
                        <ChevronRight size={13} className="text-gray-300 mt-0.5 ml-auto" />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Category chips */}
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-5 mb-3">Browse by Category</p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_CATEGORIES.concat(["Personal Care", "Household", "Instant Food"]).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => handleSearch(cat)}
                      className="flex items-center gap-1.5 bg-white border border-gray-100 rounded-full px-3 py-2 text-xs font-semibold text-gray-600 shadow-sm"
                    >
                      <span>{getCategoryIcon(cat)}</span>
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Search results grouped by category */}
            {searchQuery && searchResults.length > 0 && (
              <div className="px-4 pt-3">
                <p className="text-xs text-gray-400 font-medium mb-3">{searchResults.length} result{searchResults.length !== 1 ? "s" : ""} for "{searchQuery}"</p>
                {Object.entries(grouped).map(([category, products]) => (
                  <div key={category} className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-base">{getCategoryIcon(category)}</span>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">{category}</p>
                    </div>
                    <div className="space-y-2">
                      {products.map((product) => (
                        <button
                          key={product.barcode}
                          onClick={() => selectProduct(product)}
                          className="w-full bg-white rounded-2xl px-4 py-3.5 flex items-center gap-3 shadow-sm border border-gray-50 text-left active:scale-[0.98] transition-transform"
                        >
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 text-lg">
                            {getCategoryIcon(product.category)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-800 text-sm truncate">{product.name}</p>
                            <p className="text-[11px] text-gray-400 mt-0.5 font-mono">{product.barcode}</p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="font-bold text-primary text-sm">₹{product.price}</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">{product.weight}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* No results */}
            {searchQuery && searchResults.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                  <Search size={24} className="text-gray-300" />
                </div>
                <p className="font-semibold text-gray-500 text-sm">No products found</p>
                <p className="text-xs text-gray-400 mt-1">Try a different name or category</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── SCANNED PRODUCT CARD ── */}
      {scannedProduct && (
        <div className="absolute bottom-0 left-0 right-0 z-30 bg-white rounded-t-3xl shadow-2xl px-5 pb-8 pt-5 animate-slide-up">
          <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center flex-shrink-0 text-3xl">
              {getCategoryIcon(scannedProduct.category)}
            </div>
            <div className="flex-1">
              <p className="font-bold text-gray-800 text-base leading-snug">{scannedProduct.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">{scannedProduct.category} · {scannedProduct.weight}</p>
              <p className="text-primary font-bold text-xl mt-1">₹{scannedProduct.price}</p>
            </div>
          </div>

          <div className="flex items-center justify-between mt-5">
            <p className="text-sm font-medium text-gray-600">Quantity</p>
            <div className="flex items-center gap-4 bg-gray-50 rounded-xl px-2 py-2">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center shadow-sm active:scale-90 transition-transform"
              >
                <Minus size={14} className="text-gray-600" />
              </button>
              <span className="w-8 text-center font-bold text-gray-800 text-lg">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center shadow-sm active:scale-90 transition-transform"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mt-2 mb-4">
            <p className="text-sm text-gray-400">Item total</p>
            <p className="font-bold text-gray-800 text-base">₹{(scannedProduct.price * quantity).toFixed(2)}</p>
          </div>

          <button
            onClick={addToCart}
            className="w-full bg-primary text-white rounded-2xl py-4 font-bold text-base shadow-lg shadow-primary/25 mb-2"
          >
            Add to Cart
          </button>
          <button
            onClick={scanAgain}
            className="w-full bg-gray-50 text-gray-600 rounded-2xl py-3 font-semibold text-sm"
          >
            Scan Again
          </button>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
