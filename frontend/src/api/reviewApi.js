import { ApiError, apiRequest } from "./http";

export function toFrontendReview(review) {
  return {
    id: String(review.id),
    author: review.authorName,
    rating: review.rating,
    comment: review.comment,
    date: review.createdAt,
  };
}

// Avis approuvés d'un produit (visibles par tous).
export async function getProductReviews(productId, { page = 0, size = 12 } = {}) {
  const response = await apiRequest(`/api/products/${productId}/reviews?page=${page}&size=${size}`, {
    auth: false,
  });

  return {
    items: response.content.map(toFrontendReview),
    total: response.totalElements,
  };
}

// Avis reçus par le vendeur connecté, tous produits confondus (paginé).
export function toFrontendSellerReview(review) {
  return {
    id: String(review.id),
    author: review.authorName,
    product: review.productName,
    rating: review.rating,
    comment: review.comment,
    status: review.approved ? "Publié" : "En attente",
    date: review.createdAt,
  };
}

export async function getMySellerReviews({ page = 0, size = 12 } = {}) {
  const response = await apiRequest(`/api/seller/reviews?page=${page}&size=${size}`);

  return {
    items: response.content.map(toFrontendSellerReview),
    total: response.totalElements,
    page: response.page,
    hasMore: response.page + 1 < response.totalPages,
  };
}

// Un client laisse un avis ; il reste invisible tant qu'un administrateur ne l'a pas approuvé.
export async function createReview(productId, { rating, comment }) {
  try {
    return toFrontendReview(
      await apiRequest(`/api/products/${productId}/reviews`, {
        method: "POST",
        body: { rating, comment: comment.trim() },
      }),
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      throw new Error("Vous avez déjà donné votre avis sur ce produit.");
    }

    throw error;
  }
}

// Avis vus par l'administrateur : tous les avis, publiés ou en attente.
export function toFrontendAdminReview(review) {
  return {
    id: String(review.id),
    productId: String(review.productId),
    author: review.authorName,
    rating: review.rating,
    comment: review.comment,
    approved: Boolean(review.approved),
    status: review.approved ? "Publié" : "En attente",
    date: review.createdAt,
  };
}

export async function getAdminReviews({ page = 0, size = 50 } = {}) {
  const response = await apiRequest(`/api/admin/reviews?page=${page}&size=${size}`);

  return {
    items: response.content.map(toFrontendAdminReview),
    total: response.totalElements,
  };
}

// Publie (approved = true) ou masque (approved = false) un avis.
export async function setReviewApproval(id, approved) {
  return toFrontendAdminReview(
    await apiRequest(`/api/admin/reviews/${id}/approval`, {
      method: "PATCH",
      body: { approved },
    }),
  );
}

export function averageRating(reviews) {
  if (reviews.length === 0) return 0;
  return reviews.reduce((total, review) => total + review.rating, 0) / reviews.length;
}
