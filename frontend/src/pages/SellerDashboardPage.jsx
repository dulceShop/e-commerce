import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, PackagePlus, Star } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getMySellerDashboard } from "../api/dashboardApi";
import {
  createSellerProduct,
  deactivateSellerProduct,
  getCategories,
  getSellerProducts,
  updateSellerProduct,
  updateSellerProductStock,
} from "../api/productApi";
import { getMySellerOrders, updateSellerOrderStatus } from "../api/orderApi";
import { getMySellerReviews } from "../api/reviewApi";
import { getMySellerProfile, updateMySellerProfile } from "../api/sellerApi";
import DashboardLayout from "../layouts/DashboardLayout";
import { useToast } from "../context/ToastContext";
import { formatDate, formatPrice } from "../utils/format";

const sectionTitles = {
  dashboard: "Tableau de bord",
  produits: "Mes produits",
  commandes: "Commandes",
  stock: "Stock",
  statistiques: "Statistiques",
  avis: "Avis clients",
  parametres: "Paramètres",
};

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

// Prochaine étape possible pour une commande, et libellé du bouton.
const NEXT_ORDER_STATUS = {
  PAID: { status: "PREPARING", label: "En préparation" },
  PREPARING: { status: "SHIPPED", label: "Expédiée" },
  SHIPPED: { status: "DELIVERED", label: "Livrée" },
};

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  stock: "",
  categoryId: "",
  material: "",
  colors: "",
  sizes: "Unique",
  lowStockThreshold: "5",
};

function MetricCards({ metrics }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <article
          key={metric.label}
          className="border border-black bg-white p-5"
        >
          <p className="eyebrow text-[#6B6B6B]">{metric.label}</p>
          <p className="mt-4 font-serif text-4xl">{metric.value}</p>
          <p className="mt-3 flex items-center gap-1 text-xs text-[#8B6B3E]">
            <ArrowUpRight size={14} />
            {metric.trend}
          </p>
        </article>
      ))}
    </div>
  );
}

function StockCard({ product, onUpdate }) {
  const [value, setValue] = useState(String(product.stock));
  const [isSaving, setIsSaving] = useState(false);
  const lowStock = product.stock <= (product.lowStockThreshold ?? 5);

  useEffect(() => {
    setValue(String(product.stock));
  }, [product.stock]);

  async function submit(event) {
    event.preventDefault();
    setIsSaving(true);

    try {
      await onUpdate(product.id, Number(value));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <article className="border border-black bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold">{product.name}</p>
        <span
          className={`border px-2 py-1 text-[0.625rem] uppercase ${
            lowStock ? "border-[#B3261E] text-[#B3261E]" : "border-black"
          }`}
        >
          {lowStock ? "Stock bas" : "Disponible"}
        </span>
      </div>

      <p
        className={`mt-3 font-serif text-5xl ${
          lowStock ? "text-[#B3261E]" : ""
        }`}
      >
        {product.stock}
      </p>
      <p className="mt-2 text-xs text-[#6B6B6B]">unités restantes</p>

      <form onSubmit={submit} className="mt-5 flex gap-2">
        <input
          type="number"
          min="0"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="luxury-input min-w-0 flex-1"
          aria-label={`Nouveau stock pour ${product.name}`}
        />
        <button
          type="submit"
          disabled={isSaving}
          className="luxury-button luxury-button--secondary whitespace-nowrap disabled:opacity-50"
        >
          {isSaving ? "…" : "Mettre à jour"}
        </button>
      </form>
    </article>
  );
}

export default function SellerDashboardPage({ section = "dashboard" }) {
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [profile, setProfile] = useState(null);
  const [profileForm, setProfileForm] = useState({ shopName: "", shopDescription: "" });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [busyProductId, setBusyProductId] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedImageName, setSelectedImageName] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [reviews, setReviews] = useState([]);
  const [reviewsPage, setReviewsPage] = useState(0);
  const [reviewsHasMore, setReviewsHasMore] = useState(false);
  const [isLoadingMoreReviews, setIsLoadingMoreReviews] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const { success, error } = useToast();

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const results = await Promise.allSettled([
        getMySellerDashboard(),
        getSellerProducts(),
        getMySellerOrders(),
        getCategories(),
        getMySellerProfile(),
        getMySellerReviews({ page: 0, size: 12 }),
      ]);

      if (cancelled) return;

      const [
        dashboardResult,
        productsResult,
        ordersResult,
        categoriesResult,
        profileResult,
        reviewsResult,
      ] = results;

      if (dashboardResult.status === "fulfilled") {
        setDashboard(dashboardResult.value);
      } else {
        setErrorMessage(
          dashboardResult.reason?.message ||
            "Impossible de charger votre espace vendeur.",
        );
      }

      if (productsResult.status === "fulfilled") {
        setProducts(productsResult.value.items);
      }

      if (ordersResult.status === "fulfilled") {
        setOrders(ordersResult.value);
      }

      if (categoriesResult.status === "fulfilled") {
        setCategories(categoriesResult.value);
        setForm((current) => ({
          ...current,
          categoryId: current.categoryId || categoriesResult.value[0]?.id || "",
        }));
      }

      if (profileResult.status === "fulfilled") {
        setProfile(profileResult.value);
      }

      if (reviewsResult.status === "fulfilled") {
        setReviews(reviewsResult.value.items);
        setReviewsPage(reviewsResult.value.page);
        setReviewsHasMore(reviewsResult.value.hasMore);
      } else if (dashboardResult.status === "fulfilled") {
        setReviews(dashboardResult.value.reviews);
      }

      setIsLoading(false);
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (profile) {
      setProfileForm({
        shopName: profile.shopName || "",
        shopDescription: profile.shopDescription || "",
      });
    }
  }, [profile]);

  function updateField(field, value) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  function resetForm() {
    setEditingProductId(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id || "",
    });
    setSelectedImage(null);
    setSelectedImageName("");
  }

  function startEditingProduct(product) {
    setEditingProductId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      categoryId: product.categoryId ?? categories[0]?.id ?? "",
      material: product.material || "",
      colors: (product.colors ?? []).map((color) => color.name).join(", "),
      sizes: (product.sizes ?? []).join(", "),
      lowStockThreshold: String(product.lowStockThreshold ?? 5),
    });
    setSelectedImage(null);
    setSelectedImageName("");
    setIsProductFormOpen(true);
  }

  async function handleProductSubmit(event) {
    event.preventDefault();
    setIsSavingProduct(true);

    const editingProduct = products.find(
      (product) => product.id === editingProductId,
    );
    const payload = {
      ...form,
      colors: form.colors
        .split(",")
        .map((color) => color.trim())
        .filter(Boolean),
      sizes: form.sizes
        .split(",")
        .map((size) => size.trim())
        .filter(Boolean),
      imageFile: selectedImage,
      // Modifier un produit inactif ne doit pas le réactiver au passage.
      active: editingProduct?.active ?? true,
    };

    try {
      if (editingProductId) {
        const updatedProduct = await updateSellerProduct(editingProductId, payload);

        setProducts((currentProducts) =>
          currentProducts.map((product) =>
            product.id === editingProductId ? updatedProduct : product,
          ),
        );
        success("Le produit a été mis à jour.");
      } else {
        const createdProduct = await createSellerProduct(payload);

        setProducts((currentProducts) => [createdProduct, ...currentProducts]);
        success("Le produit a été ajouté à votre catalogue.");
      }

      setIsProductFormOpen(false);
      resetForm();
    } catch (requestError) {
      error(requestError.message || "Impossible d'enregistrer le produit.");
    } finally {
      setIsSavingProduct(false);
    }
  }

  async function handleToggleProduct(product) {
    setBusyProductId(product.id);

    try {
      if (product.active) {
        await deactivateSellerProduct(product.id);
        setProducts((currentProducts) =>
          currentProducts.map((item) =>
            item.id === product.id ? { ...item, active: false } : item,
          ),
        );
        success("Le produit a été désactivé.");
      } else {
        const updated = await updateSellerProduct(product.id, {
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          categoryId: product.categoryId,
          material: product.material,
          colors: (product.colors ?? []).map((color) => color.name),
          sizes: product.sizes ?? [],
          lowStockThreshold: product.lowStockThreshold,
          active: true,
        });

        setProducts((currentProducts) =>
          currentProducts.map((item) =>
            item.id === product.id ? updated : item,
          ),
        );
        success("Le produit a été réactivé.");
      }
    } catch (requestError) {
      error(requestError.message || "Impossible de modifier le produit.");
    } finally {
      setBusyProductId(null);
    }
  }

  async function handleOrderStatus(order) {
    const next = NEXT_ORDER_STATUS[order.statusCode];
    if (!next) return;

    setUpdatingOrderId(order.id);

    try {
      const updated = await updateSellerOrderStatus(order.id, next.status);
      setOrders((currentOrders) =>
        currentOrders.map((item) => (item.id === order.id ? updated : item)),
      );
      success(`Commande #${order.id} mise à jour.`);
    } catch (requestError) {
      error(requestError.message || "Impossible de mettre à jour la commande.");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  async function loadMoreReviews() {
    setIsLoadingMoreReviews(true);

    try {
      const next = await getMySellerReviews({ page: reviewsPage + 1, size: 12 });
      setReviews((currentReviews) => [...currentReviews, ...next.items]);
      setReviewsPage(next.page);
      setReviewsHasMore(next.hasMore);
    } catch (requestError) {
      error(requestError.message || "Impossible de charger les avis.");
    } finally {
      setIsLoadingMoreReviews(false);
    }
  }

  async function handleStockUpdate(productId, stockQuantity) {
    try {
      const updated = await updateSellerProductStock(productId, stockQuantity);
      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product.id === productId ? { ...product, stock: updated.stock, active: updated.active } : product,
        ),
      );
      success("Le stock a été mis à jour.");
    } catch (requestError) {
      error(requestError.message || "Impossible de mettre à jour le stock.");
    }
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();

    try {
      const updated = await updateMySellerProfile(profileForm);
      setProfile(updated);
      success("Vos paramètres ont été enregistrés.");
    } catch (requestError) {
      error(requestError.message || "Impossible d'enregistrer vos paramètres.");
    }
  }

  const lowStockProducts = useMemo(
    () =>
      products.filter(
        (product) => product.stock <= (product.lowStockThreshold ?? 5),
      ),
    [products],
  );

  const sortedProducts = useMemo(
    () => [...products].sort((a, b) => a.stock - b.stock),
    [products],
  );

  if (isLoading) {
    return (
      <DashboardLayout role="vendeur" title={sectionTitles[section]}>
        <p className="text-sm text-[#6B6B6B]">
          Chargement de votre espace…
        </p>
      </DashboardLayout>
    );
  }

  if (!dashboard && errorMessage) {
    return (
      <DashboardLayout role="vendeur" title={sectionTitles[section]}>
        <p className="border border-[#B3261E] p-5 text-sm text-[#B3261E]">
          {errorMessage}
        </p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="vendeur" title={sectionTitles[section]}>
      {errorMessage && dashboard && (
        <p className="mb-6 border border-[#B3261E] p-4 text-sm text-[#B3261E]">
          {errorMessage}
        </p>
      )}

      {section === "dashboard" && dashboard && (
        <div className="space-y-7">
          <MetricCards metrics={dashboard.metrics} />

          <div className="grid gap-6 xl:grid-cols-[1.5fr_0.8fr]">
            <section className="border border-black bg-white p-5 sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="eyebrow">7 derniers jours</p>
                  <h2 className="mt-2 font-serif text-3xl">Ventes</h2>
                </div>
                <span className="text-sm">{formatPrice(dashboard.revenue)}</span>
              </div>

              <div className="mt-8 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dashboard.sales}>
                    <defs>
                      <linearGradient
                        id="sellerSales"
                        x1="0"
                        x2="0"
                        y1="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#8B6B3E"
                          stopOpacity={0.4}
                        />
                        <stop
                          offset="100%"
                          stopColor="#8B6B3E"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid vertical={false} stroke="#E5E5E5" />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip formatter={(value) => formatPrice(value)} />
                    <Area
                      type="monotone"
                      dataKey="sales"
                      stroke="#000000"
                      fill="url(#sellerSales)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="border border-black bg-white p-5 sm:p-7">
              <p className="eyebrow">Produits les plus vendus</p>
              <h2 className="mt-2 font-serif text-3xl">Best-sellers</h2>

              <div className="mt-7 space-y-5">
                {dashboard.bestSellers.length === 0 && (
                  <p className="text-sm text-[#6B6B6B]">
                    Aucune vente enregistrée pour le moment.
                  </p>
                )}

                {dashboard.bestSellers.map((product, index) => (
                  <div
                    key={product.name}
                    className="flex items-start gap-4 border-b border-neutral-200 pb-4"
                  >
                    <span className="font-serif text-2xl text-[#8B6B3E]">
                      0{index + 1}
                    </span>

                    <div className="flex-1">
                      <p className="text-sm font-semibold">{product.name}</p>
                      <p className="mt-1 text-xs text-[#6B6B6B]">
                        {product.sold} unités vendues
                      </p>
                    </div>

                    <p className="text-xs">{product.revenue}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="overflow-hidden border border-black bg-white">
            <div className="border-b border-black p-5 sm:p-7">
              <p className="eyebrow">Dernières commandes</p>
              <h2 className="mt-2 font-serif text-3xl">À préparer</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="border-b border-black text-[0.625rem] tracking-[0.12em] uppercase">
                  <tr>
                    <th className="p-5">Commande</th>
                    <th className="p-5">Client</th>
                    <th className="p-5">Statut</th>
                    <th className="p-5">Total</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.slice(0, 5).map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-neutral-200"
                    >
                      <td className="p-5 font-semibold">#{order.id}</td>
                      <td className="p-5">{order.customerName}</td>
                      <td className="p-5">
                        <span className="border border-black px-2 py-1 text-[0.625rem] font-semibold tracking-[0.1em] uppercase">
                          {order.status}
                        </span>
                      </td>
                      <td className="p-5">{formatPrice(order.total)}</td>
                    </tr>
                  ))}

                  {orders.length === 0 && (
                    <tr>
                      <td className="p-5 text-sm text-[#6B6B6B]" colSpan={4}>
                        Aucune commande pour le moment.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {section === "produits" && (
        <div>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">Catalogue</p>
              <h2 className="mt-2 font-serif text-4xl">Mes produits</h2>
            </div>

            <button
              type="button"
              onClick={() => {
                if (isProductFormOpen) {
                  setIsProductFormOpen(false);
                  resetForm();
                } else {
                  resetForm();
                  setIsProductFormOpen(true);
                }
              }}
              className="luxury-button"
            >
              <PackagePlus size={17} className="mr-2" />
              Ajouter un produit
            </button>
          </div>

          {isProductFormOpen && (
            <form
              onSubmit={handleProductSubmit}
              className="mt-8 grid gap-5 border border-black bg-white p-6 md:grid-cols-2"
            >
              <input
                required
                placeholder="Nom du produit"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                className="luxury-input"
              />

              <select
                value={form.categoryId}
                onChange={(event) =>
                  updateField("categoryId", event.target.value)
                }
                className="luxury-input"
                aria-label="Catégorie du produit"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </select>

              <textarea
                required
                rows="3"
                placeholder="Description"
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                className="luxury-input resize-none md:col-span-2"
              />

              <input
                required
                type="number"
                min="1"
                step="0.01"
                placeholder="Prix (MAD)"
                value={form.price}
                onChange={(event) => updateField("price", event.target.value)}
                className="luxury-input"
              />

              <input
                required
                type="number"
                min="0"
                placeholder="Stock"
                value={form.stock}
                onChange={(event) => updateField("stock", event.target.value)}
                className="luxury-input"
              />

              <input
                type="number"
                min="0"
                placeholder="Seuil d'alerte stock"
                value={form.lowStockThreshold}
                onChange={(event) =>
                  updateField("lowStockThreshold", event.target.value)
                }
                className="luxury-input"
              />

              <input
                placeholder="Matière"
                value={form.material}
                onChange={(event) =>
                  updateField("material", event.target.value)
                }
                className="luxury-input"
              />

              <input
                placeholder="Couleurs, séparées par des virgules"
                value={form.colors}
                onChange={(event) => updateField("colors", event.target.value)}
                className="luxury-input"
              />

              <input
                placeholder="Tailles, séparées par des virgules"
                value={form.sizes}
                onChange={(event) => updateField("sizes", event.target.value)}
                className="luxury-input"
              />

              <label className="border border-dashed border-black p-4 text-sm md:col-span-2">
                Images produit

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="mt-3 block w-full text-xs"
                  onChange={(event) => {
                    const file = event.target.files?.[0];

                    if (
                      !file ||
                      !ALLOWED_IMAGE_TYPES.has(file.type) ||
                      file.size > MAX_IMAGE_SIZE
                    ) {
                      event.target.value = "";
                      setSelectedImage(null);
                      setSelectedImageName("");
                      return;
                    }

                    setSelectedImage(file);
                    setSelectedImageName(file.name);
                  }}
                />

                <p className="mt-2 text-xs text-[#6B6B6B]">
                  JPEG, PNG ou WebP — 5 Mo maximum.
                </p>
              </label>

              {selectedImageName && (
                <p className="text-sm text-[#6B6B6B]">
                  Image sélectionnée : {selectedImageName}
                </p>
              )}

              <div className="flex flex-wrap gap-3 md:col-span-2">
                <button
                  type="submit"
                  disabled={isSavingProduct}
                  className="luxury-button w-fit disabled:opacity-50"
                >
                  {isSavingProduct
                    ? "Enregistrement…"
                    : editingProductId
                      ? "Mettre à jour le produit"
                      : "Enregistrer le produit"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsProductFormOpen(false);
                    resetForm();
                  }}
                  className="luxury-button luxury-button--secondary w-fit"
                >
                  Annuler
                </button>
              </div>
            </form>
          )}

          <div className="mt-8 overflow-x-auto border border-black bg-white">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="border-b border-black text-[0.625rem] tracking-[0.12em] uppercase">
                <tr>
                  <th className="p-5">Produit</th>
                  <th className="p-5">Catégorie</th>
                  <th className="p-5">Prix</th>
                  <th className="p-5">Stock</th>
                  <th className="p-5">Statut</th>
                  <th className="p-5">Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-neutral-200"
                  >
                    <td className="flex items-center gap-3 p-5">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt=""
                          className="h-12 w-9 bg-[#F5F0E8] object-cover"
                        />
                      ) : (
                        <span className="h-12 w-9 bg-[#F5F0E8]" />
                      )}
                      <span className="font-semibold">{product.name}</span>
                    </td>
                    <td className="p-5 capitalize">
                      {product.categoryName || product.categories[0]}
                    </td>
                    <td className="p-5">{formatPrice(product.price)}</td>
                    <td className="p-5">{product.stock}</td>
                    <td className="p-5">
                      <span className="border border-black px-2 py-1 text-[0.625rem] uppercase">
                        {product.active ? "Actif" : "Inactif"}
                      </span>
                    </td>
                    <td className="p-5">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => startEditingProduct(product)}
                          className="border border-black px-3 py-1 text-xs transition-colors hover:bg-black hover:text-white"
                        >
                          Modifier
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleProduct(product)}
                          disabled={busyProductId === product.id}
                          className="border border-black px-3 py-1 text-xs transition-colors hover:bg-black hover:text-white disabled:opacity-50"
                        >
                          {busyProductId === product.id
                            ? "…"
                            : product.active
                              ? "Désactiver"
                              : "Réactiver"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {products.length === 0 && (
                  <tr>
                    <td className="p-5 text-sm text-[#6B6B6B]" colSpan={6}>
                      Aucun produit pour le moment.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === "commandes" && (
        <div className="overflow-x-auto border border-black bg-white">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="border-b border-black text-[0.625rem] tracking-[0.12em] uppercase">
              <tr>
                <th className="p-5">Commande</th>
                <th className="p-5">Client</th>
                <th className="p-5">Date</th>
                <th className="p-5">Statut</th>
                <th className="p-5">Total</th>
                <th className="p-5">Actions</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-neutral-200">
                  <td className="p-5 font-semibold">#{order.id}</td>
                  <td className="p-5">
                    <span className="block">{order.customerName}</span>
                    {order.customerEmail && (
                      <span className="mt-1 block text-xs text-[#6B6B6B]">
                        {order.customerEmail}
                      </span>
                    )}
                  </td>
                  <td className="p-5">{formatDate(order.date)}</td>
                  <td className="p-5">
                    <span className="border border-black px-2 py-1 text-[0.625rem] uppercase">
                      {order.status}
                    </span>
                  </td>
                  <td className="p-5">{formatPrice(order.total)}</td>
                  <td className="p-5">
                    {NEXT_ORDER_STATUS[order.statusCode] ? (
                      <button
                        type="button"
                        onClick={() => handleOrderStatus(order)}
                        disabled={updatingOrderId === order.id}
                        className="border border-black px-3 py-1 text-xs transition-colors hover:bg-black hover:text-white disabled:opacity-50"
                      >
                        {updatingOrderId === order.id
                          ? "…"
                          : NEXT_ORDER_STATUS[order.statusCode].label}
                      </button>
                    ) : (
                      <span className="text-xs text-[#6B6B6B]">—</span>
                    )}
                  </td>
                </tr>
              ))}

              {orders.length === 0 && (
                <tr>
                  <td className="p-5 text-sm text-[#6B6B6B]" colSpan={6}>
                    Aucune commande pour le moment.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {section === "stock" && (
        <div>
          <p className="eyebrow">Inventaire</p>
          <h2 className="mt-2 font-serif text-4xl">Gestion du stock</h2>
          <p className="mt-3 text-sm text-[#6B6B6B]">
            {lowStockProducts.length} produit(s) sous le seuil d&apos;alerte.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sortedProducts.map((product) => (
              <StockCard
                key={product.id}
                product={product}
                onUpdate={handleStockUpdate}
              />
            ))}

            {sortedProducts.length === 0 && (
              <p className="text-sm text-[#6B6B6B]">
                Aucun produit à gérer pour le moment.
              </p>
            )}
          </div>
        </div>
      )}

      {section === "statistiques" && dashboard && (
        <div className="space-y-7">
          <MetricCards metrics={dashboard.metrics} />

          <section className="border border-black bg-white p-7">
            <p className="eyebrow">Analyse</p>
            <h2 className="mt-2 font-serif text-4xl">
              Évolution des ventes
            </h2>

            <div className="mt-8 h-96">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dashboard.sales}>
                  <CartesianGrid vertical={false} stroke="#E5E5E5" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip formatter={(value) => formatPrice(value)} />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="#8B6B3E"
                    fill="#F5F0E8"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}

      {section === "avis" && dashboard && (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article key={review.id} className="border border-black bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-semibold">{review.author}</p>
                  <p className="mt-1 text-xs text-[#6B6B6B]">
                    {review.product}
                  </p>
                </div>

                <span className="flex items-center gap-1 text-sm">
                  <Star size={15} fill="currentColor" /> {review.rating}/5
                </span>
              </div>

              <p className="mt-5 text-sm leading-7">{review.comment}</p>

              <span className="mt-5 inline-block border border-black px-2 py-1 text-[0.625rem] uppercase">
                {review.status}
              </span>
            </article>
          ))}

          {reviews.length === 0 && (
            <p className="text-sm text-[#6B6B6B]">
              Aucun avis client pour le moment.
            </p>
          )}

          {reviewsHasMore && (
            <button
              type="button"
              onClick={loadMoreReviews}
              disabled={isLoadingMoreReviews}
              className="luxury-button luxury-button--secondary w-fit disabled:opacity-50"
            >
              {isLoadingMoreReviews ? "Chargement…" : "Afficher plus d'avis"}
            </button>
          )}
        </div>
      )}

      {section === "parametres" && (
        <div className="max-w-2xl border border-black bg-white p-7">
          <p className="eyebrow">Boutique</p>
          <h2 className="mt-2 font-serif text-4xl">Paramètres vendeur</h2>

          {profile && (
            <p className="mt-4 inline-block border border-black px-3 py-1 text-[0.625rem] font-semibold tracking-[0.1em] uppercase">
              {profile.approved ? "Boutique approuvée" : "En attente d'approbation"}
            </p>
          )}

          <form onSubmit={handleProfileSubmit} className="mt-8 space-y-6">
            <input
              className="luxury-input"
              value={profileForm.shopName}
              onChange={(event) =>
                setProfileForm((current) => ({
                  ...current,
                  shopName: event.target.value,
                }))
              }
              placeholder="Nom de la boutique"
              required
            />

            <textarea
              className="luxury-input resize-none"
              rows="4"
              value={profileForm.shopDescription}
              onChange={(event) =>
                setProfileForm((current) => ({
                  ...current,
                  shopDescription: event.target.value,
                }))
              }
              placeholder="Description de la boutique"
            />

            <button type="submit" className="luxury-button">
              Enregistrer
            </button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
