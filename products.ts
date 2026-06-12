import { Product } from "./types";
import { customProductsStorage } from "./storage";

export const PRODUCTS: Product[] = [
  { barcode: "8901030890112", name: "Amul Milk 1L", category: "Dairy", price: 65, weight: "1L" },
  { barcode: "8901063151949", name: "Britannia Bread", category: "Bakery", price: 45, weight: "400g" },
  { barcode: "8901491503078", name: "Maggi Noodles", category: "Instant Food", price: 14, weight: "70g" },
  { barcode: "8901030489791", name: "Colgate Toothpaste", category: "Personal Care", price: 99, weight: "200g" },
  { barcode: "8901009000027", name: "Parle-G Biscuits", category: "Snacks", price: 10, weight: "100g" },
  { barcode: "8901725000080", name: "Tata Salt 1kg", category: "Grocery", price: 25, weight: "1kg" },
  { barcode: "8901764000065", name: "Surf Excel 500g", category: "Household", price: 120, weight: "500g" },
  { barcode: "8901110501201", name: "Lays Chips", category: "Snacks", price: 20, weight: "26g" },
  { barcode: "5449000000439", name: "Coca Cola 750ml", category: "Beverages", price: 45, weight: "750ml" },
  { barcode: "8901396030161", name: "Dettol Soap", category: "Personal Care", price: 55, weight: "75g" },
];

export const CATEGORIES = [
  "Dairy", "Bakery", "Instant Food", "Personal Care", "Snacks",
  "Grocery", "Household", "Beverages", "Fruits & Vegetables",
  "Frozen Food", "Health & Wellness", "Baby Care", "Pet Care", "Other",
];

export function getAllProducts(): Product[] {
  const custom = customProductsStorage.get();
  const customBarcodes = new Set(custom.map((p) => p.barcode));
  return [
    ...custom,
    ...PRODUCTS.filter((p) => !customBarcodes.has(p.barcode)),
  ];
}

export function findProductByBarcode(barcode: string): Product | undefined {
  return getAllProducts().find((p) => p.barcode === barcode);
}

export function searchProducts(query: string): Product[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return getAllProducts().filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.barcode.includes(q)
  );
}

export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    Dairy: "🥛",
    Bakery: "🍞",
    "Instant Food": "🍜",
    "Personal Care": "🧴",
    Snacks: "🍿",
    Grocery: "🧂",
    Household: "🧺",
    Beverages: "🥤",
    "Fruits & Vegetables": "🥦",
    "Frozen Food": "🧊",
    "Health & Wellness": "💊",
    "Baby Care": "🍼",
    "Pet Care": "🐾",
    Other: "📦",
  };
  return icons[category] || "📦";
}
