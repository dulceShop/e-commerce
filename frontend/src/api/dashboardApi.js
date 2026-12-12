import dashboardData from "../data/dashboard.json";
import { formatPrice } from "../utils/format";
import { apiRequest } from "./http";
import { delay } from "./mockApi";

// Tableau de bord de démonstration, conservé pour l'espace administrateur.
export function getSellerDashboard() {
  return delay(dashboardData.seller);
}

// Tableau de bord réel du vendeur connecté (/api/seller/dashboard).
export async function getMySellerDashboard() {
  const data = await apiRequest("/api/seller/dashboard");

  const revenue = Number(data.revenue ?? 0);
  const ordersCount = Number(data.ordersCount ?? 0);
  const averageBasket = Number(data.averageBasket ?? 0);
  const activeProducts = Number(data.activeProducts ?? 0);

  return {
    revenue,
    ordersCount,
    averageBasket,
    activeProducts,
    metrics: [
      { label: "Chiffre d'affaires", value: formatPrice(revenue), trend: "hors commandes annulées" },
      { label: "Commandes", value: String(ordersCount), trend: "toutes périodes" },
      { label: "Panier moyen", value: formatPrice(averageBasket), trend: "par commande" },
      { label: "Produits actifs", value: String(activeProducts), trend: "en ligne" },
    ],
    sales: (data.sales ?? []).map((point) => ({
      day: point.day,
      sales: Number(point.sales ?? 0),
    })),
    bestSellers: (data.bestSellers ?? []).map((item) => ({
      name: item.name,
      sold: item.sold,
      revenue: formatPrice(item.revenue),
    })),
    reviews: (data.recentReviews ?? []).map((review) => ({
      id: String(review.id),
      author: review.authorName,
      product: review.productName,
      rating: review.rating,
      comment: review.comment,
      status: review.approved ? "Publié" : "En attente",
    })),
  };
}

export function getAdminDashboard() {
  return delay(dashboardData.admin);
}
