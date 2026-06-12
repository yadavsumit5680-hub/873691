export interface Product {
  barcode: string;
  name: string;
  category: string;
  price: number;
  weight: string;
  custom?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  timestamp: string;
  storeName: string;
  status: "pending" | "verified";
  verifiedAt?: string;
  firstScannedAt?: string;
  customerName?: string;
  customerPhone?: string;
}

export interface StaffSession {
  username: string;
  loginAt: string;
}

export interface FlaggedTransaction {
  id: string;
  orderId: string;
  reason: string;
  timestamp: string;
  notes: string;
  status: "open" | "resolved";
}

export interface UserProfile {
  name: string;
  phone: string;
  createdAt: string;
}

export interface StoreSettings {
  name: string;
  tagline: string;
  address: string;
  gstNumber: string;
}
