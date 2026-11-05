export type { Product, ProductFilters, Brand, Category, FilterOptions } from "@6ixxy/shared";

import type {
  Brand,
  Category,
  Coupon,
  CreateOrderPayload,
  FilterOptions,
  LoginResponse,
  Order,
  OrderStatus,
  Product,
  ProductFilters,
  Review,
  ShopSettings,
  User,
} from "@6ixxy/shared";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      ...(rest.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    let message = `Request to ${path} failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.message) message = Array.isArray(body.message) ? body.message.join(", ") : body.message;
    } catch {
      // response had no JSON body
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// ---------- Auth ----------

export function login(email: string, password: string): Promise<LoginResponse> {
  return request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
}

export function getMe(token: string): Promise<User> {
  return request("/auth/me", { token });
}

export function register(payload: {
  email: string;
  password: string;
  name: string;
  phone?: string;
}): Promise<{ message: string }> {
  return request("/auth/register", { method: "POST", body: JSON.stringify(payload) });
}

export function verifyEmail(token: string): Promise<LoginResponse> {
  return request("/auth/verify-email", { method: "POST", body: JSON.stringify({ token }) });
}
// ---------- Categories ----------

export function getCategories(): Promise<Category[]> {
  return request("/categories");
}

export function getCategory(idOrSlug: string): Promise<Category> {
  return request(`/categories/${idOrSlug}`);
}

export function createCategory(
  token: string,
  payload: { name: string; description?: string }
): Promise<Category> {
  return request("/categories", { method: "POST", body: JSON.stringify(payload), token });
}

export function updateCategory(
  token: string,
  id: string,
  payload: { name?: string; description?: string }
): Promise<Category> {
  return request(`/categories/${id}`, { method: "PATCH", body: JSON.stringify(payload), token });
}

export function deleteCategory(token: string, id: string): Promise<void> {
  return request(`/categories/${id}`, { method: "DELETE", token });
}

// ---------- Brands ----------

export function getBrands(categoryId?: string): Promise<Brand[]> {
  const qs = categoryId ? `?categoryId=${categoryId}` : "";
  return request(`/brands${qs}`);
}

export function getBrand(idOrSlug: string): Promise<Brand> {
  return request(`/brands/${idOrSlug}`);
}

export function createBrand(
  token: string,
  payload: { name: string; description?: string; categoryIds?: string[] }
): Promise<Brand> {
  return request("/brands", { method: "POST", body: JSON.stringify(payload), token });
}

export function updateBrand(
  token: string,
  id: string,
  payload: { name?: string; description?: string; categoryIds?: string[] }
): Promise<Brand> {
  return request(`/brands/${id}`, { method: "PATCH", body: JSON.stringify(payload), token });
}

export function deleteBrand(token: string, id: string): Promise<void> {
  return request(`/brands/${id}`, { method: "DELETE", token });
}

// ---------- Products ----------

function buildProductQuery(filters: ProductFilters): string {
  const params = new URLSearchParams();
  if (filters.categoryId) params.set("categoryId", filters.categoryId);
  if (filters.search) params.set("search", filters.search);
  if (filters.brand?.length) params.set("brand", filters.brand.join(","));
  if (filters.flavor?.length) params.set("flavor", filters.flavor.join(","));
  if (filters.iceType?.length) params.set("iceType", filters.iceType.join(","));
  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));
  if (filters.inStock) params.set("inStock", "true");
  return params.toString();
}

export function getProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const qs = buildProductQuery(filters);
  return request(`/products${qs ? `?${qs}` : ""}`);
}

export function getProduct(idOrSlug: string): Promise<Product> {
  return request(`/products/${idOrSlug}`);
}

export function getFilterOptions(categoryId?: string): Promise<FilterOptions> {
  const qs = categoryId ? `?categoryId=${categoryId}` : "";
  return request(`/products/filters${qs}`);
}

export function getAllProductsForAdmin(token: string): Promise<Product[]> {
  return request("/products/admin/all", { token });
}

export function createProduct(
  token: string,
  payload: object
): Promise<Product> {
  return request("/products", { method: "POST", body: JSON.stringify(payload), token });
}

export function updateProduct(
  token: string,
  id: string,
  payload: object
): Promise<Product> {
  return request(`/products/${id}`, { method: "PATCH", body: JSON.stringify(payload), token });
}

export function deleteProduct(token: string, id: string): Promise<void> {
  return request(`/products/${id}`, { method: "DELETE", token });
}

export async function uploadProductImage(token: string, productId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_URL}/products/${productId}/images`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) {
    let message = `Upload failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.message) message = Array.isArray(body.message) ? body.message.join(", ") : body.message;
    } catch {
      // response had no JSON body
    }
    throw new ApiError(res.status, message);
  }
  return res.json();
}

export function deleteProductImage(token: string, productId: string, imageId: string): Promise<void> {
  return request(`/products/${productId}/images/${imageId}`, { method: "DELETE", token });
}

// ---------- Orders ----------

export function createOrder(token: string, payload: CreateOrderPayload): Promise<Order> {
  return request("/orders", { method: "POST", body: JSON.stringify(payload), token });
}

export function createPaymentIntent(
  token: string,
  payload: CreateOrderPayload
): Promise<{ orderId: string; clientSecret: string }> {
  return request("/payments/create-intent", { method: "POST", body: JSON.stringify(payload), token });
}

export function getMyOrders(token: string): Promise<Order[]> {
  return request("/orders/mine", { token });
}

export function getOrder(token: string, id: string): Promise<Order> {
  return request(`/orders/${id}`, { token });
}

export function getAllOrders(token: string): Promise<Order[]> {
  return request("/orders", { token });
}

export function updateOrderStatus(token: string, id: string, status: OrderStatus): Promise<Order> {
  return request(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }), token });
}

// ---------- Coupons ----------

export function getMyCoupons(token: string): Promise<Coupon[]> {
  return request("/coupons/mine", { token });
}

// ---------- Reviews ----------

export function getProductReviews(productId: string): Promise<Review[]> {
  return request(`/products/${productId}/reviews`);
}

export function createReview(
  token: string,
  payload: { productId: string; rating: number; comment?: string }
): Promise<Review> {
  return request("/reviews", { method: "POST", body: JSON.stringify(payload), token });
}

// ---------- Users ----------

export function getUsers(token: string): Promise<User[]> {
  return request("/users", { token });
}

export function createUser(
  token: string,
  payload: { email: string; name: string; phone?: string }
): Promise<User> {
  return request("/users", { method: "POST", body: JSON.stringify(payload), token });
}

export function deleteUser(token: string, id: string): Promise<void> {
  return request(`/users/${id}`, { method: "DELETE", token });
}

// ---------- Shop settings ----------

export function getShopSettings(): Promise<ShopSettings> {
  return request("/shop-settings");
}

export function updateShopSettings(
  token: string,
  payload: { name?: string; address?: string; phone?: string; email?: string; hours?: string }
): Promise<ShopSettings> {
  return request("/shop-settings", { method: "PATCH", body: JSON.stringify(payload), token });
}

export { API_URL };