import dashboardData from "../data/dashboard.json";
import { formatPrice } from "../utils/format";
import { toFrontendAdminOrder } from "./adminOrderApi";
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

// Tableau de bord réel de l'administration (/api/admin/dashboard).
export async function getAdminDashboard() {
  const data = await apiRequest("/api/admin/dashboard");

  const revenue = Number(data.revenue ?? 0);
  const ordersCount = Number(data.ordersCount ?? 0);
  const customersCount = Number(data.customersCount ?? 0);
  const sellersCount = Number(data.sellersCount ?? 0);

  return {
    revenue,
    ordersCount,
    customersCount,
    sellersCount,
    metrics: [
      { label: "Chiffre d'affaires", value: formatPrice(revenue), trend: "commandes payées" },
      { label: "Commandes", value: String(ordersCount), trend: "toutes périodes" },
      { label: "Clients", value: String(customersCount), trend: "comptes inscrits" },
      { label: "Vendeurs", value: String(sellersCount), trend: "boutiques" },
    ],
    bestProducts: (data.bestProducts ?? []).map((item) => ({
      name: item.name,
      sold: item.sold,
      revenue: formatPrice(item.revenue),
    })),
    recentOrders: (data.recentOrders ?? []).map(toFrontendAdminOrder),
  };
}
