import initialProducts from "../data/products.json";
import { createId, delay, readStorage, writeStorage } from "./mockApi";

const CUSTOM_PRODUCTS_KEY = "dulceshop_custom_products";

function getAllProducts() {
  const customProducts = readStorage(CUSTOM_PRODUCTS_KEY, []);
  return [...initialProducts, ...customProducts];
}

function normalize(value) {
  return String(value || "").toLocaleLowerCase("fr");
}

export async function getProducts({
  category = "",
  search = "",
  colors = [],
  materials = [],
  minPrice = "",
  maxPrice = "",
  sort = "newest",
  page = 1,
  pageSize = 8,
} = {}) {
  let products = getAllProducts().filter((product) => product.active);

  if (category) {
    products = products.filter((product) => product.categories.includes(category));
  }

  if (search) {
    const query = normalize(search);
    products = products.filter((product) =>
      [product.name, product.description, product.material, ...product.categories]
        .map(normalize)
        .some((value) => value.includes(query)),
    );
  }

  if (colors.length > 0) {
    products = products.filter((product) =>
      product.colors.some((color) => colors.includes(normalize(color.name))),
    );
  }

  if (materials.length > 0) {
    products = products.filter((product) =>
      materials.some((material) => normalize(product.material).includes(normalize(material))),
    );
  }

  if (minPrice !== "") {
    products = products.filter((product) => product.price >= Number(minPrice));
  }

  if (maxPrice !== "") {
    products = products.filter((product) => product.price <= Number(maxPrice));
  }

  if (sort === "price-asc") {
    products.sort((first, second) => first.price - second.price);
  } else if (sort === "price-desc") {
    products.sort((first, second) => second.price - first.price);
  } else {
    products.sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt));
  }

  const start = (page - 1) * pageSize;
  const items = products.slice(start, start + pageSize);

  return delay({
    items,
    total: products.length,
    page,
    hasMore: start + pageSize < products.length,
  });
}

export async function getProductById(id) {
  const product = getAllProducts().find((item) => item.id === String(id));

  if (!product) {
    throw new Error("Produit introuvable.");
  }

  return delay(product);
}

export async function getFeaturedProducts() {
  return delay(getAllProducts().filter((product) => product.featured && product.active));
}

export async function getProductSuggestions(query) {
  if (!query || query.trim().length < 2) {
    return delay([]);
  }

  const normalizedQuery = normalize(query);

  return delay(
    getAllProducts()
      .filter((product) => product.active)
      .filter((product) => normalize(product.name).includes(normalizedQuery))
      .slice(0, 5),
  );
}

export async function getCategories() {
  const definitions = [
    { slug: "femme", label: "Femme" },
    { slug: "homme", label: "Homme" },
    { slug: "sacs", label: "Sacs" },
    { slug: "voyage", label: "Voyage" },
    { slug: "accessoires", label: "Accessoires" },
    { slug: "cadeaux", label: "Cadeaux" },
  ];

  return delay(definitions);
}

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