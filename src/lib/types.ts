export const statuses = ["AVAILABLE", "ACTIVE", "SUSPENDED"] as const;
export type CardStatus = (typeof statuses)[number];
export const statusLabels: Record<CardStatus, string> = {
  AVAILABLE: "Disponible",
  ACTIVE: "Activa",
  SUSPENDED: "Suspendida",
};
export const productTypes = ["TARJETA", "HABLADOR"] as const;
export type ProductType = (typeof productTypes)[number];
// Base price and full unit cost (acrylic + print + NFC + QR sticker), in USD.
// The form pre-fills them; the price charged can change for packs or discounts.
export const products: Record<
  ProductType,
  { label: string; price: number; cost: number }
> = {
  TARJETA: { label: "Tarjeta acrílica NFC + QR", price: 13, cost: 2.56 },
  HABLADOR: { label: "Hablador NFC + QR", price: 20, cost: 4.81 },
};
export type Card = {
  id: string;
  public_code: string;
  client_id: string | null;
  label: string | null;
  business_name: string | null;
  google_review_url: string | null;
  status: CardStatus;
  notes: string | null;
  product_type: ProductType | null;
  sale_price: number | null;
  unit_cost: number | null;
  created_at: string;
  activated_at: string | null;
  updated_at: string;
};
export const cardColumns =
  "id,public_code,client_id,label,business_name,google_review_url,status,notes,product_type,sale_price,unit_cost,created_at,activated_at,updated_at";
export type Report = {
  total: number;
  available: number;
  active: number;
  suspended: number;
  activations: number;
  cards: Card[];
  page: number;
  pages: number;
};
export type ProductSales = {
  product_type: ProductType;
  units: number;
  revenue: number;
  cost: number;
  profit: number;
};
export type SalesReport = {
  products: ProductSales[];
  units: number;
  revenue: number;
  cost: number;
  profit: number;
  pending: { units: number; revenue: number; profit: number };
  without_product: number;
};

export type Client = {
  id: string;
  business_name: string;
  google_review_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export const cardListColumns =
  "id,public_code,client_id,label,business_name,status,created_at,activated_at";
