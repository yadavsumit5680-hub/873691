import { CartItem, Order, StaffSession, FlaggedTransaction, UserProfile, StoreSettings, Product } from "./types";

const KEYS = {
  CART: "ql_cart",
  ORDERS: "ql_orders",
  STAFF_SESSION: "ql_staff_session",
  VERIFIED_QRS: "ql_verified_qrs",
  FLAGGED: "ql_flagged",
  SCAN_COUNT: "ql_scan_count",
  USER_PROFILE: "ql_user_profile",
  STORE_SETTINGS: "ql_store_settings",
  CUSTOM_PRODUCTS: "ql_custom_products",
};

function get<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function set<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const cartStorage = {
  get: (): CartItem[] => get<CartItem[]>(KEYS.CART, []),
  set: (items: CartItem[]) => set(KEYS.CART, items),
  clear: () => localStorage.removeItem(KEYS.CART),
  addItem(item: CartItem) {
    const cart = this.get();
    const existing = cart.find((c) => c.product.barcode === item.product.barcode);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      cart.push(item);
    }
    this.set(cart);
  },
  updateQuantity(barcode: string, quantity: number) {
    const cart = this.get().map((c) =>
      c.product.barcode === barcode ? { ...c, quantity } : c
    );
    this.set(cart);
  },
  removeItem(barcode: string) {
    this.set(this.get().filter((c) => c.product.barcode !== barcode));
  },
};

export const orderStorage = {
  get: (): Order[] => get<Order[]>(KEYS.ORDERS, []),
  add(order: Order) {
    const orders = this.get();
    orders.unshift(order);
    set(KEYS.ORDERS, orders);
  },
  update(orderId: string, patch: Partial<Order>) {
    const orders = this.get().map((o) =>
      o.id === orderId ? { ...o, ...patch } : o
    );
    set(KEYS.ORDERS, orders);
  },
  findById(id: string): Order | undefined {
    return this.get().find((o) => o.id === id);
  },
};

export const verifiedQrStorage = {
  get: (): Record<string, string> => get<Record<string, string>>(KEYS.VERIFIED_QRS, {}),
  markVerified(orderId: string) {
    const verified = this.get();
    verified[orderId] = new Date().toISOString();
    set(KEYS.VERIFIED_QRS, verified);
  },
  wasVerified(orderId: string): string | null {
    return this.get()[orderId] ?? null;
  },
};

export const staffSessionStorage = {
  get: (): StaffSession | null => get<StaffSession | null>(KEYS.STAFF_SESSION, null),
  set: (session: StaffSession) => set(KEYS.STAFF_SESSION, session),
  clear: () => localStorage.removeItem(KEYS.STAFF_SESSION),
};

export const flaggedStorage = {
  get: (): FlaggedTransaction[] => get<FlaggedTransaction[]>(KEYS.FLAGGED, []),
  add(flag: FlaggedTransaction) {
    const flags = this.get();
    flags.unshift(flag);
    set(KEYS.FLAGGED, flags);
  },
  updateNotes(id: string, notes: string, status: "open" | "resolved") {
    const flags = this.get().map((f) =>
      f.id === id ? { ...f, notes, status } : f
    );
    set(KEYS.FLAGGED, flags);
  },
};

export const scanCountStorage = {
  get: (): number => get<number>(KEYS.SCAN_COUNT, 0),
  increment(): number {
    const count = this.get() + 1;
    set(KEYS.SCAN_COUNT, count);
    return count;
  },
  reset: () => localStorage.removeItem(KEYS.SCAN_COUNT),
};

export const userProfileStorage = {
  get: (): UserProfile | null => get<UserProfile | null>(KEYS.USER_PROFILE, null),
  set: (profile: UserProfile) => set(KEYS.USER_PROFILE, profile),
  clear: () => localStorage.removeItem(KEYS.USER_PROFILE),
};

export const storeSettingsStorage = {
  get: (): StoreSettings => get<StoreSettings>(KEYS.STORE_SETTINGS, {
    name: "FreshMart",
    tagline: "Your Neighbourhood Supermart",
    address: "Ground Floor, City Mall, MG Road",
    gstNumber: "27AAAAA0000A1Z5",
  }),
  set: (settings: StoreSettings) => set(KEYS.STORE_SETTINGS, settings),
};

export const customProductsStorage = {
  get: (): Product[] => get<Product[]>(KEYS.CUSTOM_PRODUCTS, []),
  add(product: Product) {
    const products = this.get();
    const idx = products.findIndex((p) => p.barcode === product.barcode);
    if (idx >= 0) {
      products[idx] = product;
    } else {
      products.unshift({ ...product, custom: true });
    }
    set(KEYS.CUSTOM_PRODUCTS, products);
  },
  remove(barcode: string) {
    set(KEYS.CUSTOM_PRODUCTS, this.get().filter((p) => p.barcode !== barcode));
  },
  update(barcode: string, patch: Partial<Product>) {
    set(KEYS.CUSTOM_PRODUCTS, this.get().map((p) =>
      p.barcode === barcode ? { ...p, ...patch } : p
    ));
  },
};

export function generateOrderId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `QL-${ts}-${rand}`;
}

export function formatCurrency(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
