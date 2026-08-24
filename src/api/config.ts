export const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL ??
  (import.meta.env.DEV ? "http://localhost:3000" : "https://api.caplore.in")
).replace(/\/$/, "");

