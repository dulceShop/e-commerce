import { apiRequest } from "./http";
import { createId, delay, readStorage, writeStorage } from "./mockApi";

const CUSTOM_PRODUCTS_KEY = "dulceshop_custom_products";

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
    active: true,
    featured: false,
    categories: product.categoryName ? [slugify(product.categoryName)] : [],
    categoryName: product.categoryName || "",
    sellerName: product.sellerName || "",
    image: product.mainImageUrl || "",
    secondaryImage: null,
    // Pas encore gérés par le backend :
    material: "",
    colors: [],
    sizes: [],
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

// TODO (espace vendeur) : encore une maquette, à brancher sur /api/seller/products.
export async function createSellerProduct(payload) {
  const products = readStorage(CUSTOM_PRODUCTS_KEY, []);

  const newProduct = {
    id: createId("product"),
    name: payload.name,
    reference: `ME-NEW-${Date.now().toString().slice(-5)}`,
    price: Number(payload.price),
    categories: [payload.category],
    description: payload.description,
    longDescription: payload.description,
    material: payload.material || "Matière à préciser",
    colors: [{ name: payload.color || "Noir", hex: payload.colorHex || "#111111" }],
    sizes: payload.sizes?.length ? payload.sizes : ["Unique"],
    stock: Number(payload.stock),
    active: true,
    featured: false,
    sellerName: payload.sellerName || "Atelier partenaire",
    image: payload.imagePreview || "/media/product-1.jpg",
    secondaryImage: payload.imagePreview || "/media/product-1.jpg",
    createdAt: new Date().toISOString(),
  };

  writeStorage(CUSTOM_PRODUCTS_KEY, [newProduct, ...products]);

  return delay(newProduct);
}