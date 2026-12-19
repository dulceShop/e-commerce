// Client HTTP unique vers le backend Spring Boot.
// VITE_API_URL : adresse du backend (vide = même domaine, utile derrière nginx).
export const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8080").replace(/\/$/, "");
const TOKEN_KEY = "dulceshop_token";

export const AUTH_EXPIRED_EVENT = "dulceshop:auth-expired";

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // stockage indisponible : l'utilisateur devra se reconnecter
  }
}

export function clearToken() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // rien à faire
  }
}

export class ApiError extends Error {
  constructor(message, status, fieldErrors = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

// URL publique d'une image : les chemins /uploads/... viennent du backend.
export function mediaUrl(url) {
  if (!url) return "";

  if (/^(https?:)?\/\//i.test(url) || url.startsWith("data:") || url.startsWith("blob:")) {
    return url;
  }

  return `${API_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

export async function apiRequest(path, { method = "GET", body, auth = true, headers: extraHeaders } = {}) {
  const headers = { Accept: "application/json", ...(extraHeaders ?? {}) };
  const token = auth ? getToken() : null;

  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Impossible de joindre le serveur. Réessayez dans un instant.", 0);
  }

  if (response.status === 204) return null;

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    // Jeton expiré ou invalide : on déconnecte l'utilisateur.
    if (response.status === 401 && token) {
      clearToken();
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }

    throw new ApiError(
      data?.message || "Une erreur est survenue.",
      response.status,
      data?.fieldErrors ?? null,
    );
  }

  return data;
}

// Envoi d'un fichier (multipart/form-data). Le navigateur définit lui-même
// le Content-Type et la limite du formulaire.
export async function apiUpload(path, formData) {
  const headers = { Accept: "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers,
      body: formData,
    });
  } catch {
    throw new ApiError("Impossible de joindre le serveur. Réessayez dans un instant.", 0);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      clearToken();
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }

    throw new ApiError(
      data?.message || "Une erreur est survenue.",
      response.status,
      data?.fieldErrors ?? null,
    );
  }

  return data;
}

// Premier message de validation du backend s'il existe, sinon le message général.
export function getErrorMessage(error, fallback = "Une erreur est survenue.") {
  const fieldMessages = Object.values(error?.fieldErrors ?? {});
  return fieldMessages[0] || error?.message || fallback;
}
