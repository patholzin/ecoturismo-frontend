const base = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
const tokenKey = "eco.token";
export const session = {
  get: () => localStorage.getItem(tokenKey),
  set: (value) =>
    value
      ? localStorage.setItem(tokenKey, value)
      : localStorage.removeItem(tokenKey),
};
export async function api(path, options = {}) {
  const token = session.get();
  let response;
  try {
    response = await fetch(`${base}${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error(
      "No se pudo conectar con el servidor. Comprueba que el backend esté iniciado.",
    );
  }
  const data =
    response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token) {
      session.set(null);
      window.dispatchEvent(new Event("eco:expired"));
    }
    const error = new Error(
      data?.errors
        ? Object.values(data.errors).flat().join(" ")
        : data?.message || "No fue posible completar la operación.",
    );
    error.status = response.status;
    throw error;
  }
  return data;
}
export const money = (value) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(value || 0);
export const dateLabel = (value) =>
  new Intl.DateTimeFormat("es-MX", { dateStyle: "long" }).format(
    new Date(value.slice(0, 10) + "T12:00:00"),
  );
export function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
