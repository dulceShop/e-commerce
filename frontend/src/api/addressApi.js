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
