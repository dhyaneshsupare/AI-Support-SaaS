import { parseSSE } from "./sse.js";

let baseUrl = (import.meta.env?.VITE_API_URL || "") + "/api/v1";
export const setBaseUrl = (url) => { baseUrl = url + "/api/v1"; };

const hasStorage = typeof localStorage !== "undefined";
export const storage = {
  get(key) { try { return hasStorage ? localStorage.getItem(key) : null; } catch { return null; } },
  set(key, value) { try { if (hasStorage) localStorage.setItem(key, value); } catch { /* ignore */ } },
  remove(key) { try { if (hasStorage) localStorage.removeItem(key); } catch { /* ignore */ } },
};

let memoryToken = null;
export const getToken = () => memoryToken ?? storage.get("token");
export function setToken(token) {
  memoryToken = token;
  if (token) storage.set("token", token); else storage.remove("token");
}

let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function errorMessage(data) {
  const d = data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((e) => e.msg).join("; ");
  return "Something went wrong";
}

async function request(path, { method = "GET", body, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { headers["Content-Type"] = "application/json"; payload = JSON.stringify(body); }

  const res = await fetch(baseUrl + path, { method, headers, body: payload });
  if (res.status === 204) return null;
  let data = null;
  try { data = await res.json(); } catch { /* no body */ }
  if (!res.ok) {
    if (res.status === 401 && token && onUnauthorized) onUnauthorized();
    throw new ApiError(res.status, errorMessage(data));
  }
  return data;
}

export const api = {
  register: (email, password, organization_name) =>
    request("/auth/register", { method: "POST", body: { email, password, organization_name } }),
  login: (email, password) => request("/auth/login", { method: "POST", body: { email, password } }),
  me: () => request("/auth/me"),

  listBots: () => request("/bots"),
  getBot: (id) => request(`/bots/${id}`),
  createBot: (data) => request("/bots", { method: "POST", body: data }),
  updateBot: (id, data) => request(`/bots/${id}`, { method: "PATCH", body: data }),
  deleteBot: (id) => request(`/bots/${id}`, { method: "DELETE" }),

  listDocuments: (botId) => request(`/bots/${botId}/documents`),
  uploadDocument: (botId, file) => {
    const form = new FormData();
    form.append("file", file);
    return request(`/bots/${botId}/documents`, { method: "POST", form });
  },
  deleteDocument: (botId, docId) => request(`/bots/${botId}/documents/${docId}`, { method: "DELETE" }),

  listSessions: (botId) => request(`/bots/${botId}/sessions`),
  getSession: (botId, sessionId) => request(`/bots/${botId}/sessions/${sessionId}`),

  listUsers: () => request("/users"),
  addUser: (data) => request("/users", { method: "POST", body: data }),
  removeUser: (id) => request(`/users/${id}`, { method: "DELETE" }),
};

/** Streams a customer chat answer. Calls onToken(text) as pieces arrive, then onDone({session_id, sources}). */
export async function streamChat(botId, question, sessionId, { onToken, onDone, onError, signal } = {}) {
  const res = await fetch(`${baseUrl}/public/bots/${botId}/chat/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, session_id: sessionId || undefined }),
    signal,
  });
  if (!res.ok) {
    let data = null;
    try { data = await res.json(); } catch { /* no body */ }
    throw new ApiError(
      res.status,
      res.status === 429 ? "You're sending messages too quickly. Please wait a moment." : errorMessage(data),
    );
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const { events, rest } = parseSSE(buffer);
    buffer = rest;
    for (const evt of events) {
      if (evt.type === "token") onToken?.(evt.text);
      else if (evt.type === "done") onDone?.(evt);
      else if (evt.type === "error") onError?.(evt.message);
    }
  }
}
