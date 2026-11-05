// Shared types used by every 6ixxy client (website, and later the mobile app)
// that talks to the NestJS API. Keep this in sync with apps/api/prisma/schema.prisma.

export type Role = "OWNER" | "CUSTOMER";
export type OrderStatus = "PENDING" | "READY_FOR_PICKUP" | "COMPLETED" | "CANCELLED";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";export type IceType = "ICE" | "REGULAR";

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: Role;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  categories: Category[];
  createdAt: string;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  position: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number | string;
  stock: number;
  brandId: string | null;
  brand: Brand | null;
  flavor: string | null;
  iceType: IceType | null;
  nicotineStrengthMg: number | null;
  puffCount: number | null;
  isActive: boolean;
  categoryId: string | null;
  category: Category | null;
  images: ProductImage[];
  createdAt: string;
  updatedAt: string;
}

export interface FilterOptions {
  brands: string[];
  flavors: string[];
  iceTypes: IceType[];
  priceRange: { min: number; max: number };
}

export interface ProductFilters {
  categoryId?: string;
  search?: string;
  brand?: string[];
  flavor?: string[];
  iceType?: string[];
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  product: Product;
  quantity: number;
  unitPrice: number | string;
  lineTotal: number | string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  user?: Pick<User, "id" | "email" | "name">;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentIntentId: string | null;
  paidAt: string | null;
  subtotal: number | string;
  discountAmount: number | string;
  total: number | string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  percentOff: number | string;
  userId: string;
  isRedeemed: boolean;
  orderId: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  user?: Pick<User, "id" | "name">;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface ShopSettings {
  id: number;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  hours: string | null;
}

export interface LoginResponse {
  accessToken: string;
  user: Pick<User, "id" | "email" | "name" | "role">;
}

export interface CreateOrderItemPayload {
  productId: string;
  quantity: number;
}

export interface CreateOrderPayload {
  items: CreateOrderItemPayload[];
  couponCodes?: string[];
}