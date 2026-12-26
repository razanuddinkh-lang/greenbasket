export type UserRole = "admin" | "manager" | "customer";
export type User = { _id: string; name: string; email: string; photoURL?: string; emailVerified?: boolean; role: UserRole; isActive?: boolean; managerVerificationStatus?: "not_required" | "pending" | "approved" | "rejected"; managerVerifiedAt?: string | null; createdAt?: string; store?: Store | string };
export type Store = { _id: string; name: string; slug?: string; address?: string; manager?: string; isActive?: boolean };
export type Product = {
  _id: string; name: string; slug?: string; description?: string; image: string; images?: string[];
  category: string; unit: string; price: number; discountPrice?: number | null; stock: number;
  paymentMethods?: ("cod" | "sslcommerz")[];
  store: Store | string; isActive?: boolean; createdAt?: string;
};
export type CartItem = { product: Product; quantity: number };
export type Order = {
  _id: string; orderNumber: string; items: Array<{ product: Product | string; name: string; image: string; unit: string; price: number; quantity: number }>;
  store?: Store | string; customer?: { name: string; email?: string } | string; totalAmount: number; subtotal: number; deliveryCharge: number; status: string; paymentStatus: string;
  paymentMethod: string; createdAt: string; deliveryAddress?: { name: string; phone: string; address: string };
};
