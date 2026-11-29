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
import { getSellerDashboard } from "../api/dashboardApi";
import { createSellerProduct, getProducts } from "../api/productApi";
import { getSellerOrders } from "../api/orderApi";
import DashboardLayout from "../layouts/DashboardLayout";
import { useToast } from "../context/ToastContext";
import { formatPrice } from "../utils/format";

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

function createSafeImagePreview(file) {
  if (
    !file ||
    !ALLOWED_IMAGE_TYPES.has(file.type) ||
    file.size > MAX_IMAGE_SIZE
  ) {
    return null;
  }

  return URL.createObjectURL(file);
}

function isSafeBlobUrl(value) {
  return typeof value === "string" && value.startsWith("blob:");
}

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

export default function SellerDashboardPage({ section = "dashboard" }) {
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [preview, setPreview] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "sacs",
    material: "",
    color: "Noir",
    sizes: "Unique",
  });

  const { success } = useToast();

  useEffect(() => {
    getSellerDashboard().then(setDashboard);
    getProducts({ pageSize: 50 }).then((response) => setProducts(response.items));
    getSellerOrders().then(setOrders);
  }, []);

  async function handleProductSubmit(event) {
    event.preventDefault();

    const createdProduct = await createSellerProduct({
      ...form,
      sizes: form.sizes
        .split(",")
        .map((size) => size.trim())
        .filter(Boolean),
      imagePreview: preview,
    });

    setProducts((currentProducts) => [createdProduct, ...currentProducts]);
    setIsProductFormOpen(false);
    setPreview("");

    setForm({
      name: "",
      description: "",
      price: "",
      stock: "",
      category: "sacs",
      material: "",
      color: "Noir",
      sizes: "Unique",
    });

    success("Le produit a été ajouté à votre catalogue.");
  }

  function updateField(field, value) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  const lowStockProducts = useMemo(
    () => products.filter((product) => product.stock <= 5),
    [products],
  );

  if (!dashboard) {
    return (
      <DashboardLayout role="vendeur" title={sectionTitles[section]}>
        <p className="text-sm text-[#6B6B6B]">
          Chargement de votre espace…
        </p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="vendeur" title={sectionTitles[section]}>
      {section === "dashboard" && (
        <div className="space-y-7">
          <MetricCards metrics={dashboard.metrics} />

          <div className="grid gap-6 xl:grid-cols-[1.5fr_0.8fr]">
            <section className="border border-black bg-white p-5 sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="eyebrow">30 derniers jours</p>
                  <h2 className="mt-2 font-serif text-3xl">Ventes</h2>
                </div>
                <span className="text-sm">{formatPrice(8790)}</span>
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
                      <td className="p-5 font-semibold">{order.id}</td>
                      <td className="p-5">{order.customerName}</td>
                      <td className="p-5">
                        <span className="border border-black px-2 py-1 text-[0.625rem] font-semibold tracking-[0.1em] uppercase">
                          {order.status}
                        </span>
                      </td>
                      <td className="p-5">{formatPrice(order.total)}</td>
                    </tr>
                  ))}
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
              onClick={() => setIsProductFormOpen((value) => !value)}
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
                value={form.category}
                onChange={(event) =>
                  updateField("category", event.target.value)
                }
                className="luxury-input"
              >
                <option value="sacs">Sacs</option>
                <option value="femme">Femme</option>
                <option value="homme">Homme</option>
                <option value="accessoires">Accessoires</option>
                <option value="voyage">Voyage</option>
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
                placeholder="Prix (€)"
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
                placeholder="Matière"
                value={form.material}
                onChange={(event) =>
                  updateField("material", event.target.value)
                }
                className="luxury-input"
              />

              <input
                placeholder="Couleur"
                value={form.color}
                onChange={(event) => updateField("color", event.target.value)}
                className="luxury-input"
              />

              <input
                placeholder="Tailles, séparées par des virgules"
                value={form.sizes}
                onChange={(event) => updateField("sizes", event.target.value)}
                className="luxury-input md:col-span-2"
              />

              <label className="border border-dashed border-black p-4 text-sm md:col-span-2">
                Images produit

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="mt-3 block w-full text-xs"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    const previewUrl = createSafeImagePreview(file);

                    if (!previewUrl) {
                      event.target.value = "";
                      return;
                    }

                    setPreview((currentPreview) => {
                      if (isSafeBlobUrl(currentPreview)) {
                        URL.revokeObjectURL(currentPreview);
                      }

                      return previewUrl;
                    });
                  }}
                />

                <p className="mt-2 text-xs text-[#6B6B6B]">
                  JPEG, PNG ou WebP — 5 Mo maximum.
                </p>
              </label>

              <label className="border border-dashed border-black p-4 text-sm md:col-span-2">
                Vidéo optionnelle

                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  className="mt-3 block w-full text-xs"
                />
              </label>

              {isSafeBlobUrl(preview) && (
                <img
                  src={preview}
                  alt="Aperçu du produit sélectionné"
                  className="h-48 w-36 object-cover"
                />
              )}

              <button
                type="submit"
                className="luxury-button w-fit md:col-span-2"
              >
                Enregistrer le produit
              </button>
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
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-neutral-200"
                  >
                    <td className="flex items-center gap-3 p-5">
                      <img
                        src={product.image}
                        alt=""
                        className="h-12 w-9 bg-[#F5F0E8] object-cover"
                      />
                      <span className="font-semibold">{product.name}</span>
                    </td>
                    <td className="p-5 capitalize">
                      {product.categories[0]}
                    </td>
                    <td className="p-5">{formatPrice(product.price)}</td>
                    <td className="p-5">{product.stock}</td>
                    <td className="p-5">
                      <span className="border border-black px-2 py-1 text-[0.625rem] uppercase">
                        {product.active ? "Actif" : "Inactif"}
                      </span>
                    </td>
                  </tr>
                ))}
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
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-neutral-200">
                  <td className="p-5 font-semibold">{order.id}</td>
                  <td className="p-5">{order.customerName}</td>
                  <td className="p-5">{order.date}</td>
                  <td className="p-5">
                    <span className="border border-black px-2 py-1 text-[0.625rem] uppercase">
                      {order.status}
                    </span>
                  </td>
                  <td className="p-5">{formatPrice(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {section === "stock" && (
        <div>
          <p className="eyebrow">Inventaire</p>
          <h2 className="mt-2 font-serif text-4xl">Alertes de stock</h2>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {lowStockProducts.map((product) => (
              <article
                key={product.id}
                className="border border-black bg-white p-5"
              >
                <p className="text-sm font-semibold">{product.name}</p>
                <p className="mt-3 font-serif text-5xl text-[#B3261E]">
                  {product.stock}
                </p>
                <p className="mt-2 text-xs text-[#6B6B6B]">
                  unités restantes
                </p>
                <button
                  type="button"
                  className="luxury-button luxury-button--secondary mt-5 w-full"
                >
                  Mettre à jour le stock
                </button>
              </article>
            ))}
          </div>
        </div>
      )}

      {section === "statistiques" && (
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

      {section === "avis" && (
        <div className="space-y-4">
          {dashboard.reviews.map((review) => (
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
        </div>
      )}

      {section === "parametres" && (
        <div className="max-w-2xl border border-black bg-white p-7">
          <p className="eyebrow">Boutique</p>
          <h2 className="mt-2 font-serif text-4xl">Paramètres vendeur</h2>

          <div className="mt-8 space-y-6">
            <input
              className="luxury-input"
              defaultValue="Atelier Morel"
              placeholder="Nom de la boutique"
            />

            <textarea
              className="luxury-input resize-none"
              rows="4"
              defaultValue="Créations artisanales et pièces de voyage."
            />

            <button type="button" className="luxury-button">
              Enregistrer
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}