const BASE_URL = "https://attendance-tracker-9toz.onrender.com/api";

export async function api(endpoint, options = {}) {
  const token = localStorage.getItem("token");
  const { raw, ...fetchOptions } = options;

  const headers = {
    ...(raw ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...fetchOptions.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
    body:
      fetchOptions.body && typeof fetchOptions.body !== "string"
        ? JSON.stringify(fetchOptions.body)
        : fetchOptions.body,
  });

  if (!response.ok) {
    const text = await response.text();
    let message = text;

    try {
      message = JSON.parse(text).message || text;
    } catch {}

    if (response.status === 401) {
      localStorage.removeItem("token");
    }

    throw new Error(message || "API request failed");
  }

  if (raw) return response.blob();

  const text = await response.text();
  return text ? JSON.parse(text) : {};
}

// Current date: YYYY-MM-DD
export function today() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Format date/time
export function time(value) {
  if (!value) return "";

  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
