const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").trim().replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status = 500, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("gb_token") : null;
  const headers = new Headers(options.headers || {});
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  if (!isFormData && options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`, {
      ...options,
      headers,
      cache: "no-store",
      credentials: "omit",
    });
  } catch {
    throw new ApiError(
      "Cannot reach the GreenBasket API. Check NEXT_PUBLIC_API_URL, the Express server and the CORS allow-list.",
      0,
      "API_UNREACHABLE_OR_CORS",
    );
  }

  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await response.json().catch(() => ({}))
    : await response.text();

  if (!response.ok) {
    const message = typeof body === "object" && body && "message" in body
      ? String((body as { message?: unknown }).message || "Something went wrong.")
      : typeof body === "string" && body
        ? body
        : "Something went wrong.";
    const code = typeof body === "object" && body && "code" in body
      ? String((body as { code?: unknown }).code || "")
      : undefined;
    throw new ApiError(message, response.status, code);
  }

  return body as T;
}

export const imageFallback = "https://images.unsplash.com/photo-1542838132-92c53300491e?w=700&q=80";
export const money = (value: number) => `৳${Number(value || 0).toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;
