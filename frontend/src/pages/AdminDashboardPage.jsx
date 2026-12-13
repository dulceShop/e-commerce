import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ShieldAlert, X } from "lucide-react";
import DashboardLayout from "../layouts/DashboardLayout";
import {
  createAdminCoupon,
  getAdminCoupons,
  setCouponActive,
  updateAdminCoupon,
} from "../api/adminCouponApi";
import {
  NEXT_ORDER_ACTIONS,
  ORDER_STATUS_FILTERS,
  getAdminOrders,
  updateAdminOrderStatus,
} from "../api/adminOrderApi";
import {
  getAdminProducts,
  setProductActive,
} from "../api/adminProductApi";
import { ROLE_FILTERS, getAdminUsers, setUserActive } from "../api/adminUserApi";
import {
  createCategory,
  deleteCategory,
  getAdminCategories,
  updateCategory,
} from "../api/categoryApi";
import { getAdminDashboard } from "../api/dashboardApi";
import { getErrorMessage } from "../api/http";
import { getAdminReviews, setReviewApproval } from "../api/reviewApi";
import {
  approveSellerRequest,
  getSellerRequests,
  rejectSellerRequest,
} from "../api/sellerProfileApi";
import { useToast } from "../context/ToastContext";
import { formatPrice } from "../utils/format";

const sectionTitles = {
  dashboard: "Tableau de bord",
  utilisateurs: "Utilisateurs",
  vendeurs: "Vendeurs",
  produits: "Produits",
  commandes: "Commandes",
  categories: "Catégories",
  promos: "Codes promo",
  avis: "Avis signalés",
};

// Demande de boutique du backend -> ligne affichée dans l'administration.
function toVendorRow(request) {
  const owner = [request.userFirstName, request.userLastName]
    .filter(Boolean)
    .join(" ");

  return {
    id: request.id,
    shop: request.shopName,
    owner: owner || request.userEmail || "—",
    email: request.userEmail || "",
    status: request.approved ? "Approuvé" : "En attente",
  };
}



function AdminMetricCards({ metrics }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <article
          key={metric.label}
          className="border border-black bg-white p-5"
        >
          <p className="eyebrow text-[#6B6B6B]">{metric.label}</p>
          <p className="mt-4 font-serif text-4xl">{metric.value}</p>
          <p className="mt-3 text-xs text-[#8B6B3E]">{metric.trend}</p>
        </article>
      ))}
    </div>
  );
}

export default function AdminDashboardPage({ section = "dashboard" }) {
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [orderFilter, setOrderFilter] = useState("Toutes");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("Tous");
  const [categoryForm, setCategoryForm] = useState({ id: null, name: "", description: "" });
  const [couponForm, setCouponForm] = useState({
    id: null,
    code: "",
    discountPercent: 10,
    expiresAt: "",
  });
  const { success, error } = useToast();

  useEffect(() => {
    getAdminDashboard()
      .then(setDashboard)
      .catch((requestError) => {
        error(getErrorMessage(requestError, "Tableau de bord indisponible."));
        setDashboard({ metrics: [], bestProducts: [], recentOrders: [] });
      });

    getSellerRequests()
      .then((requests) => setVendors(requests.map(toVendorRow)))
      .catch(() => setVendors([]));

    getAdminReviews()
      .then((result) => setReviews(result.items))
      .catch(() => setReviews([]));
  }, []);

  useEffect(() => {
    if (section !== "produits") return;

    getAdminProducts({ size: 100 })
      .then((result) => setProducts(result.items))
      .catch(() => setProducts([]));
  }, [section]);

  useEffect(() => {
    if (section !== "categories") return;

    getAdminCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, [section]);

  useEffect(() => {
    if (section !== "promos") return;

    getAdminCoupons()
      .then(setCoupons)
      .catch(() => setCoupons([]));
  }, [section]);

  // Recherche et filtre exécutés côté serveur, avec une courte attente
  // pour ne pas interroger l'API à chaque lettre tapée.
  useEffect(() => {
    if (section !== "utilisateurs") return undefined;

    const timer = setTimeout(() => {
      getAdminUsers({ role: ROLE_FILTERS[roleFilter], q: search })
        .then((result) => setUsers(result.items))
        .catch(() => setUsers([]));
    }, 300);

    return () => clearTimeout(timer);
  }, [section, roleFilter, search]);

  useEffect(() => {
    if (section !== "commandes") return;

    getAdminOrders({ status: ORDER_STATUS_FILTERS[orderFilter] })
      .then((result) => setOrders(result.items))
      .catch(() => setOrders([]));
  }, [section, orderFilter]);

  async function advanceOrder(order) {
    const action = NEXT_ORDER_ACTIONS[order.statusCode];
    if (!action) return;

    try {
      const updated = await updateAdminOrderStatus(order.id, action.status);
      setOrders((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      success(`Commande n°${updated.id} : ${updated.status}.`);
    } catch (requestError) {
      error(getErrorMessage(requestError, "Action impossible."));
    }
  }

  async function updateVendorStatus(id, status) {
    try {
      if (status === "Approuvé") {
        await approveSellerRequest(id);
      } else {
        await rejectSellerRequest(id);
      }

      setVendors((await getSellerRequests()).map(toVendorRow));

      success(
        status === "Approuvé"
          ? "Le vendeur a été approuvé."
          : "La demande vendeur a été refusée.",
      );
    } catch (requestError) {
      error(getErrorMessage(requestError, "Action impossible."));
    }
  }

  async function updateReviewApproval(id, approved) {
    try {
      const updated = await setReviewApproval(id, approved);
      setReviews((current) =>
        current.map((review) => (review.id === updated.id ? updated : review)),
      );
      success(approved ? "L'avis est publié." : "L'avis est masqué.");
    } catch (requestError) {
      error(getErrorMessage(requestError, "Action impossible."));
    }
  }

  async function toggleUserStatus(user) {
    try {
      const updated = await setUserActive(user.id, !user.active);
      setUsers((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      success(
        updated.active ? "Le compte est réactivé." : "Le compte est suspendu.",
      );
    } catch (requestError) {
      error(getErrorMessage(requestError, "Action impossible."));
    }
  }

  async function toggleProductStatus(product) {
    try {
      const updated = await setProductActive(product.id, !product.active);
      setProducts((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      success(
        updated.active
          ? "Le produit est remis en ligne."
          : "Le produit a été désactivé.",
      );
    } catch (requestError) {
      error(getErrorMessage(requestError, "Action impossible."));
    }
  }

  async function saveCategory(event) {
    event.preventDefault();

    const payload = {
      name: categoryForm.name,
      description: categoryForm.description,
    };

    try {
      if (categoryForm.id) {
        const updated = await updateCategory(categoryForm.id, payload);
        setCategories((current) =>
          current.map((item) => (item.id === updated.id ? updated : item)),
        );
        success("La catégorie a été modifiée.");
      } else {
        const created = await createCategory(payload);
        setCategories((current) => [created, ...current]);
        success("La catégorie a été ajoutée.");
      }

      setCategoryForm({ id: null, name: "", description: "" });
    } catch (requestError) {
      error(getErrorMessage(requestError, "Enregistrement impossible."));
    }
  }

  async function removeCategory(category) {
    if (!window.confirm(`Supprimer la catégorie « ${category.name} » ?`)) return;

    try {
      await deleteCategory(category.id);
      setCategories((current) => current.filter((item) => item.id !== category.id));
      success("La catégorie a été supprimée.");
    } catch (requestError) {
      error(getErrorMessage(requestError, "Suppression impossible."));
    }
  }

  async function saveCoupon(event) {
    event.preventDefault();

    const payload = {
      code: couponForm.code,
      discountPercent: couponForm.discountPercent,
      // Le champ date renvoie "YYYY-MM-DD" : on le convertit en date-heure locale.
      expiresAt: couponForm.expiresAt
        ? `${couponForm.expiresAt}T23:59:00`
        : null,
    };

    try {
      if (couponForm.id) {
        const updated = await updateAdminCoupon(couponForm.id, payload);
        setCoupons((current) =>
          current.map((item) => (item.id === updated.id ? updated : item)),
        );
        success("Le code promo a été modifié.");
      } else {
        const created = await createAdminCoupon(payload);
        setCoupons((current) => [created, ...current]);
        success("Le code promo a été créé.");
      }

      setCouponForm({ id: null, code: "", discountPercent: 10, expiresAt: "" });
    } catch (requestError) {
      error(getErrorMessage(requestError, "Enregistrement impossible."));
    }
  }

  async function toggleCouponStatus(coupon) {
    try {
      const updated = await setCouponActive(coupon.id, !coupon.active);
      setCoupons((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      success(
        updated.active ? "Le code promo est actif." : "Le code promo est désactivé.",
      );
    } catch (requestError) {
      error(getErrorMessage(requestError, "Action impossible."));
    }
  }

  if (!dashboard) {
    return (
      <DashboardLayout role="admin" title={sectionTitles[section]}>
        <p className="text-sm text-[#6B6B6B]">
          Chargement de l'administration…
        </p>
      </DashboardLayout>
    );
  }

  const pendingReviews = reviews.filter((review) => !review.approved);

  return (
    <DashboardLayout role="admin" title={sectionTitles[section]}>
      {section === "dashboard" && (
        <div className="space-y-7">
          <AdminMetricCards metrics={dashboard.metrics} />

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="border border-black bg-white p-7">
              <p className="eyebrow">Vendeurs</p>
              <h2 className="mt-2 font-serif text-4xl">
                Demandes en attente
              </h2>

              <div className="mt-7 space-y-4">
                {vendors.filter((vendor) => vendor.status === "En attente")
                  .length === 0 && (
                  <p className="text-sm text-[#6B6B6B]">
                    Aucune demande en attente.
                  </p>
                )}

                {vendors
                  .filter((vendor) => vendor.status === "En attente")
                  .map((vendor) => (
                    <div
                      key={vendor.id}
                      className="flex items-center justify-between border-b border-neutral-200 pb-4"
                    >
                      <div>
                        <p className="text-sm font-semibold">
                          {vendor.shop}
                        </p>
                        <p className="mt-1 text-xs text-[#6B6B6B]">
                          {vendor.owner} · {vendor.email || "—"}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          updateVendorStatus(vendor.id, "Approuvé")
                        }
                        className="border border-black px-3 py-2 text-[0.625rem] font-semibold uppercase"
                      >
                        Approuver
                      </button>
                    </div>
                  ))}
              </div>
            </section>

            <section className="border border-black bg-white p-7">
              <p className="eyebrow">Modération</p>
              <h2 className="mt-2 font-serif text-4xl">Avis à modérer</h2>

              <div className="mt-7 space-y-4">
                {pendingReviews.length === 0 && (
                  <p className="text-sm text-[#6B6B6B]">
                    Aucun avis en attente.
                  </p>
                )}

                {pendingReviews.slice(0, 3).map((review) => (
                  <div
                    key={review.id}
                    className="border-b border-neutral-200 pb-4"
                  >
                    <div className="flex justify-between gap-4">
                      <p className="text-sm font-semibold">
                        {review.author} · {review.rating}/5
                      </p>
                      <ShieldAlert size={18} className="text-[#B3261E]" />
                    </div>
                    <p className="mt-2 text-xs text-[#6B6B6B]">
                      {review.comment}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="border border-black bg-white p-7">
              <p className="eyebrow">Ventes</p>
              <h2 className="mt-2 font-serif text-4xl">Meilleures ventes</h2>

              <div className="mt-7 space-y-4">
                {dashboard.bestProducts.length === 0 && (
                  <p className="text-sm text-[#6B6B6B]">
                    Aucune vente enregistrée pour le moment.
                  </p>
                )}

                {dashboard.bestProducts.map((product) => (
                  <div
                    key={product.name}
                    className="flex items-center justify-between border-b border-neutral-200 pb-4"
                  >
                    <div>
                      <p className="text-sm font-semibold">{product.name}</p>
                      <p className="mt-1 text-xs text-[#6B6B6B]">
                        {product.sold} vendu(s)
                      </p>
                    </div>
                    <p className="text-sm">{product.revenue}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="border border-black bg-white p-7">
              <p className="eyebrow">Activité</p>
              <h2 className="mt-2 font-serif text-4xl">Commandes récentes</h2>

              <div className="mt-7 space-y-4">
                {dashboard.recentOrders.length === 0 && (
                  <p className="text-sm text-[#6B6B6B]">
                    Aucune commande pour le moment.
                  </p>
                )}

                {dashboard.recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between border-b border-neutral-200 pb-4"
                  >
                    <div>
                      <p className="text-sm font-semibold">
                        n°{order.id} · {order.customerName}
                      </p>
                      <p className="mt-1 text-xs text-[#6B6B6B]">
                        {order.status}
                      </p>
                    </div>
                    <p className="text-sm">{formatPrice(order.total)}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {section === "utilisateurs" && (
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Comptes</p>
              <h2 className="mt-2 font-serif text-4xl">Utilisateurs</h2>
            </div>

            <div className="flex gap-3">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rechercher"
                className="border border-black px-4 py-3 text-sm"
              />

              <select
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
                className="border border-black px-3 text-sm"
              >
                <option>Tous</option>
                <option>Client</option>
                <option>Vendeur</option>
                <option>Administrateur</option>
              </select>
            </div>
          </div>

          <div className="mt-8 overflow-x-auto border border-black bg-white">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-black text-[0.625rem] tracking-[0.12em] uppercase">
                <tr>
                  <th className="p-5">Utilisateur</th>
                  <th className="p-5">Rôle</th>
                  <th className="p-5">Statut</th>
                  <th className="p-5">Action</th>
                </tr>
              </thead>

              <tbody>
                {users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-5 text-sm text-[#6B6B6B]">
                      Aucun utilisateur trouvé.
                    </td>
                  </tr>
                )}

                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-neutral-200"
                  >
                    <td className="p-5">
                      <p className="font-semibold">{user.name}</p>
                      <p className="mt-1 text-xs text-[#6B6B6B]">
                        {user.email}
                      </p>
                    </td>
                    <td className="p-5">{user.role}</td>
                    <td className="p-5">{user.status}</td>
                    <td className="p-5">
                      {user.roleCode !== "ADMIN" && (
                        <button
                          type="button"
                          onClick={() => toggleUserStatus(user)}
                          className="border border-black px-3 py-2 text-[0.625rem] font-semibold uppercase"
                        >
                          {user.active ? "Suspendre" : "Réactiver"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === "vendeurs" && (
        <div className="overflow-x-auto border border-black bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-black text-[0.625rem] tracking-[0.12em] uppercase">
              <tr>
                <th className="p-5">Boutique</th>
                <th className="p-5">Propriétaire</th>
                <th className="p-5">Contact</th>
                <th className="p-5">Statut</th>
                <th className="p-5">Actions</th>
              </tr>
            </thead>

            <tbody>
              {vendors.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-5 text-sm text-[#6B6B6B]">
                    Aucune demande de boutique pour le moment.
                  </td>
                </tr>
              )}

              {vendors.map((vendor) => (
                <tr key={vendor.id} className="border-b border-neutral-200">
                  <td className="p-5 font-semibold">{vendor.shop}</td>
                  <td className="p-5">{vendor.owner}</td>
                  <td className="p-5">{vendor.email || "—"}</td>
                  <td className="p-5">{vendor.status}</td>
                  <td className="p-5">
                    {vendor.status === "En attente" && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateVendorStatus(vendor.id, "Approuvé")
                          }
                          className="grid h-8 w-8 place-items-center border border-black"
                          aria-label="Approuver le vendeur"
                        >
                          <Check size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            updateVendorStatus(vendor.id, "Refusé")
                          }
                          className="grid h-8 w-8 place-items-center border border-black"
                          aria-label="Refuser le vendeur"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {section === "produits" && (
        <div>
          <div>
            <p className="eyebrow">Catalogue</p>
            <h2 className="mt-2 font-serif text-4xl">Tous les produits</h2>
            <p className="mt-3 text-sm text-[#6B6B6B]">
              Un produit désactivé disparaît du catalogue public sans être supprimé.
            </p>
          </div>

          <div className="mt-8 overflow-x-auto border border-black bg-white">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-black text-[0.625rem] tracking-[0.12em] uppercase">
                <tr>
                  <th className="p-5">Produit</th>
                  <th className="p-5">Vendeur</th>
                  <th className="p-5">Prix</th>
                  <th className="p-5">Stock</th>
                  <th className="p-5">Statut</th>
                  <th className="p-5">Action</th>
                </tr>
              </thead>

              <tbody>
                {products.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-5 text-sm text-[#6B6B6B]">
                      Aucun produit pour le moment.
                    </td>
                  </tr>
                )}

                {products.map((product) => (
                  <tr key={product.id} className="border-b border-neutral-200">
                    <td className="p-5 font-semibold">
                      {product.name}
                      <span className="mt-1 block text-xs font-normal text-[#6B6B6B]">
                        {product.categoryName}
                      </span>
                    </td>
                    <td className="p-5">{product.sellerName}</td>
                    <td className="p-5">{formatPrice(product.price)}</td>
                    <td className="p-5">{product.stock}</td>
                    <td className="p-5">
                      <span
                        className={`border px-3 py-2 text-xs ${
                          product.active
                            ? "border-black"
                            : "border-[#B3261E] text-[#B3261E]"
                        }`}
                      >
                        {product.status}
                      </span>
                    </td>
                    <td className="p-5">
                      <button
                        type="button"
                        onClick={() => toggleProductStatus(product)}
                        className="border border-black px-3 py-2 text-[0.625rem] font-semibold uppercase"
                      >
                        {product.active ? "Désactiver" : "Réactiver"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === "commandes" && (
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Ventes</p>
              <h2 className="mt-2 font-serif text-4xl">Commandes</h2>
            </div>

            <select
              value={orderFilter}
              onChange={(event) => setOrderFilter(event.target.value)}
              className="border border-black px-3 py-3 text-sm"
            >
              {Object.keys(ORDER_STATUS_FILTERS).map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
          </div>

          <div className="mt-8 overflow-x-auto border border-black bg-white">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-black text-[0.625rem] tracking-[0.12em] uppercase">
                <tr>
                  <th className="p-5">Commande</th>
                  <th className="p-5">Client</th>
                  <th className="p-5">Date</th>
                  <th className="p-5">Statut</th>
                  <th className="p-5">Total</th>
                  <th className="p-5">Action</th>
                </tr>
              </thead>

              <tbody>
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-5 text-sm text-[#6B6B6B]">
                      Aucune commande pour ce filtre.
                    </td>
                  </tr>
                )}

                {orders.map((order) => {
                  const action = NEXT_ORDER_ACTIONS[order.statusCode];

                  return (
                    <tr key={order.id} className="border-b border-neutral-200">
                      <td className="p-5 font-semibold">
                        n°{order.id}
                        <span className="mt-1 block text-xs font-normal text-[#6B6B6B]">
                          {order.itemsCount} article(s)
                        </span>
                      </td>
                      <td className="p-5">
                        <p>{order.customerName}</p>
                        <p className="mt-1 text-xs text-[#6B6B6B]">
                          {order.customerEmail}
                          {order.guest ? " · visiteur" : ""}
                        </p>
                      </td>
                      <td className="p-5">
                        {order.date
                          ? new Date(order.date).toLocaleDateString("fr-FR")
                          : "—"}
                      </td>
                      <td className="p-5">{order.status}</td>
                      <td className="p-5">
                        {formatPrice(order.total)}
                        {order.couponCode && (
                          <span className="mt-1 block text-xs text-[#8B6B3E]">
                            Code {order.couponCode}
                          </span>
                        )}
                      </td>
                      <td className="p-5">
                        {action && (
                          <button
                            type="button"
                            onClick={() => advanceOrder(order)}
                            className="border border-black px-3 py-2 text-[0.625rem] font-semibold uppercase"
                          >
                            {action.label}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === "categories" && (
        <div className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
          <form
            onSubmit={saveCategory}
            className="h-fit border border-black bg-white p-7"
          >
            <p className="eyebrow">Catalogue</p>
            <h2 className="mt-2 font-serif text-3xl">
              {categoryForm.id ? "Modifier la catégorie" : "Nouvelle catégorie"}
            </h2>

            <label className="mt-6 block text-sm">
              Nom
              <input
                value={categoryForm.name}
                onChange={(event) =>
                  setCategoryForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                required
                maxLength={100}
                className="luxury-input mt-2"
              />
            </label>

            <label className="mt-5 block text-sm">
              Description (facultative)
              <textarea
                value={categoryForm.description}
                onChange={(event) =>
                  setCategoryForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                rows={3}
                maxLength={255}
                className="luxury-input mt-2"
              />
            </label>

            <div className="mt-6 flex gap-3">
              <button type="submit" className="luxury-button">
                {categoryForm.id ? "Enregistrer" : "Ajouter"}
              </button>

              {categoryForm.id && (
                <button
                  type="button"
                  onClick={() =>
                    setCategoryForm({ id: null, name: "", description: "" })
                  }
                  className="luxury-button luxury-button--secondary"
                >
                  Annuler
                </button>
              )}
            </div>
          </form>

          <div className="border border-black bg-white p-7">
            <p className="eyebrow">Catalogue</p>
            <h2 className="mt-2 font-serif text-3xl">Catégories existantes</h2>

            <div className="mt-6 space-y-3">
              {categories.length === 0 && (
                <p className="text-sm text-[#6B6B6B]">
                  Aucune catégorie pour le moment.
                </p>
              )}

              {categories.map((category) => (
                <div
                  key={category.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 py-4"
                >
                  <div>
                    <p className="font-semibold">{category.name}</p>
                    {category.description && (
                      <p className="mt-1 text-xs text-[#6B6B6B]">
                        {category.description}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setCategoryForm({
                          id: category.id,
                          name: category.name,
                          description: category.description,
                        })
                      }
                      className="underline"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCategory(category)}
                      className="text-[#B3261E] underline"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === "promos" && (
        <div className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
          <form
            onSubmit={saveCoupon}
            className="h-fit border border-black bg-white p-7"
          >
            <p className="eyebrow">Marketing</p>
            <h2 className="mt-2 font-serif text-3xl">
              {couponForm.id ? "Modifier le code" : "Nouveau code promo"}
            </h2>

            <label className="mt-6 block text-sm">
              Code
              <input
                value={couponForm.code}
                onChange={(event) =>
                  setCouponForm((current) => ({
                    ...current,
                    code: event.target.value.toUpperCase(),
                  }))
                }
                required
                maxLength={50}
                placeholder="DULCE10"
                className="luxury-input mt-2"
              />
            </label>

            <label className="mt-5 block text-sm">
              Remise (%)
              <input
                type="number"
                min={1}
                max={100}
                value={couponForm.discountPercent}
                onChange={(event) =>
                  setCouponForm((current) => ({
                    ...current,
                    discountPercent: event.target.value,
                  }))
                }
                required
                className="luxury-input mt-2"
              />
            </label>

            <label className="mt-5 block text-sm">
              Date d&apos;expiration (facultative)
              <input
                type="date"
                value={couponForm.expiresAt}
                onChange={(event) =>
                  setCouponForm((current) => ({
                    ...current,
                    expiresAt: event.target.value,
                  }))
                }
                className="luxury-input mt-2"
              />
            </label>

            <div className="mt-6 flex gap-3">
              <button type="submit" className="luxury-button">
                {couponForm.id ? "Enregistrer" : "Créer"}
              </button>

              {couponForm.id && (
                <button
                  type="button"
                  onClick={() =>
                    setCouponForm({
                      id: null,
                      code: "",
                      discountPercent: 10,
                      expiresAt: "",
                    })
                  }
                  className="luxury-button luxury-button--secondary"
                >
                  Annuler
                </button>
              )}
            </div>
          </form>

          <div className="border border-black bg-white p-7">
            <p className="eyebrow">Marketing</p>
            <h2 className="mt-2 font-serif text-3xl">Codes existants</h2>

            <div className="mt-6 space-y-3">
              {coupons.length === 0 && (
                <p className="text-sm text-[#6B6B6B]">
                  Aucun code promo pour le moment.
                </p>
              )}

              {coupons.map((coupon) => (
                <div
                  key={coupon.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 py-4"
                >
                  <div>
                    <p className="font-semibold">
                      {coupon.code} · -{coupon.discountPercent} %
                    </p>
                    <p className="mt-1 text-xs text-[#6B6B6B]">
                      {coupon.expiresAt
                        ? `Expire le ${new Date(coupon.expiresAt).toLocaleDateString("fr-FR")}`
                        : "Sans expiration"}
                      {" · "}
                      {coupon.status}
                    </p>
                  </div>

                  <div className="flex gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setCouponForm({
                          id: coupon.id,
                          code: coupon.code,
                          discountPercent: coupon.discountPercent,
                          expiresAt: coupon.expiresAt
                            ? coupon.expiresAt.slice(0, 10)
                            : "",
                        })
                      }
                      className="underline"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCouponStatus(coupon)}
                      className="underline"
                    >
                      {coupon.active ? "Désactiver" : "Activer"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === "avis" && (
        <div className="space-y-4">
          {reviews.length === 0 && (
            <p className="text-sm text-[#6B6B6B]">Aucun avis pour le moment.</p>
          )}

          {reviews.map((review) => (
            <article
              key={review.id}
              className="border border-black bg-white p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-semibold">
                    {review.author} · {review.rating}/5
                  </p>
                  <Link
                    to={`/produit/${review.productId}`}
                    className="mt-1 block text-xs text-[#6B6B6B] underline"
                  >
                    Voir le produit n°{review.productId}
                  </Link>
                </div>

                <span
                  className={`border px-3 py-2 text-xs ${
                    review.approved
                      ? "border-black"
                      : "border-[#B3261E] text-[#B3261E]"
                  }`}
                >
                  {review.status}
                </span>
              </div>

              <p className="mt-4 text-sm">{review.comment}</p>

              <div className="mt-6 flex gap-3">
                {!review.approved && (
                  <button
                    type="button"
                    onClick={() => updateReviewApproval(review.id, true)}
                    className="luxury-button"
                  >
                    Publier
                  </button>
                )}
                {review.approved && (
                  <button
                    type="button"
                    onClick={() => updateReviewApproval(review.id, false)}
                    className="luxury-button luxury-button--secondary"
                  >
                    Masquer
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

    </DashboardLayout>
  );
}