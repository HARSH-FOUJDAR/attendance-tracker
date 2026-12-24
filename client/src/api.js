export async function api(path, { method = "GET", body, raw } = {}) {
  const token = sessionStorage.getItem("token");
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  if (res.status === 401 && token) {
    sessionStorage.removeItem("token");
    location.reload();
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "Request failed. Is the server running?");
  }
  return raw ? res.blob() : res.json();
}

const zone = "Asia/Kolkata"; // keep in sync with TIMEZONE in server/.env
export const time = (d) =>
  d
    ? new Date(d).toLocaleTimeString("en-IN", {
        timeZone: zone,
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";
export const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: zone });
