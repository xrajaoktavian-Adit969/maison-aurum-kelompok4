export type Category = 'pria' | 'wanita' | 'unisex';

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Category;
  description: string;
  top_notes: string;
  heart_notes: string;
  base_notes: string;
  size_ml: number;
  price: number; // Rupiah
  stock: number;
  accent: string; // warna cairan botol (hex)
  image_url: string | null;
  featured: boolean;
  avg_rating: number;
  review_count: number;
  liked: boolean;
};

export type CartItem = {
  product_id: string;
  quantity: number;
  slug: string;
  name: string;
  category: Category;
  size_ml: number;
  price: number;
  stock: number;
  accent: string;
  image_url: string | null;
};

export type Review = {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
  user_name: string;
  product_name?: string;
  product_slug?: string;
  product_accent?: string;
};

export type Order = {
  id: string;
  user_id: string;
  customer_name?: string;
  customer_email?: string;
  total: number;
  status: string;
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  payment_method: string;
  created_at: string;
  item_count?: number;
};

export type OrderItem = {
  id: string;
  product_id: string | null;
  name: string;
  price: number;
  quantity: number;
  accent: string | null;
};
