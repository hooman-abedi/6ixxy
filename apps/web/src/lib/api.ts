import type {
  Category,
  Coupon,
  CreateOrderPayload,
  FilterOptions,
  LoginResponse,
  Order,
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

// ---------- Categories ----------

export function getCategories(): Promise<Category[]> {
  return request("/categories");
}

export function getCategory(idOrSlug: string): Promise<Category> {
  return request(`/categories/${idOrSlug}`);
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

// ---------- Orders ----------

export function createOrder(token: string, payload: CreateOrderPayload): Promise<Order> {
  return request("/orders", { method: "POST", body: JSON.stringify(payload), token });
}

export function getMyOrders(token: string): Promise<Order[]> {
  return request("/orders/mine", { token });
}

export function getOrder(token: string, id: string): Promise<Order> {
  return request(`/orders/${id}`, { token });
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

// ---------- Shop settings ----------

export function getShopSettings(): Promise<ShopSettings> {
  return request("/shop-settings");
}

export { API_URL };