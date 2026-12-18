import { apiRequest, apiUpload, mediaUrl } from "./http";

// Couleur nommée -> pastille affichée sur la fiche produit.
const COLOR_HEX = {
  noir: "#111111",
  black: "#111111",
  blanc: "#F7F7F2",
  white: "#F7F7F2",
  beige: "#D8C3A5",
  camel: "#C19A6B",
  marron: "#6B4F3A",
  brown: "#6B4F3A",
  gris: "#8A8A8A",
  grey: "#8A8A8A",
  gray: "#8A8A8A",
  bleu: "#2F4F6F",
  blue: "#2F4F6F",
  rouge: "#A63A3A",
  red: "#A63A3A",
  vert: "#4F6F52",
  green: "#4F6F52",
  rose: "#D9A5A5",
  pink: "#D9A5A5",
  or: "#B79255",
  gold: "#B79255",
  argent: "#B9BCC0",
  silver: "#B9BCC0",
  bordeaux: "#5E2B33",
};

function colorToFrontend(value) {
  if (value && typeof value === "object") {
    return { name: value.name, hex: value.hex || COLOR_HEX[value.name?.toLowerCase()] || "#8A8A8A" };
  }

  const name = String(value ?? "").trim();
  return { name, hex: COLOR_HEX[name.toLowerCase()] || "#8A8A8A" };
}

// Tri de l'interface -> paramètre `sort` du backend (vide = plus récents d'abord).
const SORT_MAP = {
  "price-asc": "price,asc",
  "price-desc": "price,desc",
};

export function slugify(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Produit du backend (ProductResponse) -> produit utilisé par l'interface.
export function toFrontendProduct(product) {
  return {
    id: String(product.id),
    reference: `DS-${String(product.id).padStart(4, "0")}`,
    name: product.name,
    description: product.description || "",
    longDescription: product.description || "",
    price: Number(product.price),
    stock: product.stockQuantity,
    lowStockThreshold: product.lowStockThreshold ?? 5,
    active: product.active ?? true,
    featured: false,
    categories: product.categoryName ? [slugify(product.categoryName)] : [],
    categoryName: product.categoryName || "",
    categoryId: product.categoryId ?? null,
    sellerName: product.sellerName || "",
    image: mediaUrl(product.mainImageUrl || ""),
    secondaryImage: null,
    material: product.material || "",
    colors: (product.colors ?? []).map(colorToFrontend),
    sizes: product.sizes ?? [],
    createdAt: product.createdAt,
  };
}

let categoriesPromise = null;

// Catégories du backend, mises en cache pour la durée de la session.
export function getCategories() {
  if (!categoriesPromise) {
    categoriesPromise = apiRequest("/api/categories", { auth: false })
      .then((categories) =>
        categories.map((category) => ({
          id: category.id,
          slug: slugify(category.name),
          label: category.name,
        })),
      )
      .catch((error) => {
        categoriesPromise = null;
        throw error;
      });
  }

  return categoriesPromise;
}

export function resetCategoriesCache() {
  categoriesPromise = null;
}

export async function getProducts({
  category = "",
  search = "",
  minPrice = "",
  maxPrice = "",
  sort = "newest",
  page = 1,
  pageSize = 8,
} = {}) {
  const params = new URLSearchParams();
  params.set("page", String(page - 1));
  params.set("size", String(Math.min(pageSize, 50)));

  if (search.trim()) params.set("q", search.trim());
  if (minPrice !== "") params.set("minPrice", String(minPrice));
  if (maxPrice !== "") params.set("maxPrice", String(maxPrice));
  if (SORT_MAP[sort]) params.set("sort", SORT_MAP[sort]);

  if (category) {
    const categories = await getCategories();
    const match = categories.find((item) => item.slug === category);

    // Catégorie inconnue : aucun résultat plutôt que tout le catalogue.
    if (!match) {
      return { items: [], total: 0, page, hasMore: false };
    }

    params.set("categoryId", String(match.id));
  }

  const response = await apiRequest(`/api/products?${params}`, { auth: false });

  return {
    items: response.content.map(toFrontendProduct),
    total: response.totalElements,
    page,
    hasMore: response.page + 1 < response.totalPages,
  };
}

export async function getProductById(id) {
  try {
    return toFrontendProduct(await apiRequest(`/api/products/${id}`, { auth: false }));
  } catch (error) {
    if (error.status === 404) {
      throw new Error("Produit introuvable.");
    }

    throw error;
  }
}

export async function getProductRecommendations(id, limit = 4) {
  const items = await apiRequest(`/api/products/${id}/recommendations?limit=${limit}`, {
    auth: false,
  });
  return items.map(toFrontendProduct);
}

// Pas de notion de « produit vedette » côté backend : on affiche les plus récents.
export async function getFeaturedProducts() {
  const response = await getProducts({ pageSize: 8 });
  return response.items;
}

export async function getProductSuggestions(query) {
  if (!query || query.trim().length < 2) {
    return [];
  }

  const response = await getProducts({ search: query, pageSize: 5 });
  return response.items;
}

// --- Espace vendeur -------------------------------------------------------

// Le vendeur saisit une catégorie par son slug : on retrouve son identifiant.
async function resolveCategoryId(categoryId, categorySlug) {
  if (categoryId !== undefined && categoryId !== null && categoryId !== "") {
    return Number(categoryId);
  }

  if (!categorySlug) {
    return null;
  }

  const categories = await getCategories();
  const match = categories.find(
    (item) => item.slug === categorySlug || String(item.id) === String(categorySlug),
  );

  return match ? match.id : null;
}

export async function uploadSellerImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  return apiUpload("/api/seller/uploads", formData);
}

export async function getSellerProducts({ page = 1, pageSize = 50 } = {}) {
  const params = new URLSearchParams();
  params.set("page", String(page - 1));
  params.set("size", String(Math.min(pageSize, 50)));

  const response = await apiRequest(`/api/seller/products?${params}`);

  return {
    items: response.content.map(toFrontendProduct),
    total: response.totalElements,
    page,
    hasMore: response.page + 1 < response.totalPages,
  };
}

function productBody(payload) {
  return {
    name: payload.name,
    description: payload.description || "",
    price: Number(payload.price),
    stockQuantity: Number(payload.stock),
    categoryId: payload.categoryId ?? null,
    active: payload.active ?? true,
    material: payload.material || null,
    colors: payload.colors ?? [],
    sizes: payload.sizes ?? [],
    ...(payload.lowStockThreshold != null
      ? { lowStockThreshold: Number(payload.lowStockThreshold) }
      : {}),
  };
}

export async function createSellerProduct(payload) {
  const categoryId = await resolveCategoryId(payload.categoryId, payload.category);

  let imagePath = "";
  if (payload.imageFile) {
    const uploaded = await uploadSellerImage(payload.imageFile);
    imagePath = uploaded.url;
  }

  const created = await apiRequest("/api/seller/products", {
    method: "POST",
    body: productBody({ ...payload, categoryId }),
  });

  if (imagePath) {
    await apiRequest(`/api/seller/products/${created.id}/images`, {
      method: "POST",
      body: { url: imagePath, main: true },
    });
  }

  return {
    ...toFrontendProduct(created),
    image: mediaUrl(imagePath || created.mainImageUrl || ""),
  };
}

export async function updateSellerProduct(id, payload) {
  const categoryId = await resolveCategoryId(payload.categoryId, payload.category);

  const updated = await apiRequest(`/api/seller/products/${id}`, {
    method: "PUT",
    body: productBody({ ...payload, categoryId }),
  });

  // Nouvelle image facultative : elle remplace l'image principale affichée.
  if (payload.imageFile) {
    const uploaded = await uploadSellerImage(payload.imageFile);
    await apiRequest(`/api/seller/products/${id}/images`, {
      method: "POST",
      body: { url: uploaded.url, main: true },
    });

    return { ...toFrontendProduct(updated), image: mediaUrl(uploaded.url) };
  }

  return toFrontendProduct(updated);
}

export async function updateSellerProductStock(id, stockQuantity) {
  return toFrontendProduct(
    await apiRequest(`/api/seller/products/${id}/stock`, {
      method: "PATCH",
      body: { stockQuantity: Number(stockQuantity) },
    }),
  );
}

export async function deactivateSellerProduct(id) {
  await apiRequest(`/api/seller/products/${id}`, { method: "DELETE" });
}

export function getSellerProductImages(productId) {
  return apiRequest(`/api/seller/products/${productId}/images`);
}