import { apiRequest } from "./http";

export function getMyAddresses() {
  return apiRequest("/api/me/addresses");
}

export function addAddress({ street, city, postalCode, country }) {
  return apiRequest("/api/me/addresses", {
    method: "POST",
    body: { street, city, postalCode, country },
  });
}

// Une adresse enregistrée -> une seule ligne, comme l'attend la commande.
export function formatAddress({ street, postalCode, city, country }) {
  return `${street}, ${postalCode} ${city}, ${country}`;
}

export function updateAddress(id, { street, city, postalCode, country }) {
  return apiRequest(`/api/me/addresses/${id}`, {
    method: "PUT",
    body: { street, city, postalCode, country },
  });
}

export function setPrimaryAddress(id) {
  return apiRequest(`/api/me/addresses/${id}/primary`, { method: "PUT" });
}

export function deleteAddress(id) {
  return apiRequest(`/api/me/addresses/${id}`, { method: "DELETE" });
}
