import { useEffect, useState } from "react";
import { Heart, LogOut, MapPin, Package, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cancelOrder, getMyOrders, payOrder } from "../api/orderApi";
import AddressesSection from "../components/account/AddressesSection";
import ProfileSection from "../components/account/ProfileSection";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatDate, formatPrice } from "../utils/format";

const tabs = [
  ["profil", "Profil", UserRound],
  ["commandes", "Commandes", Package],
  ["adresses", "Adresses", MapPin],
  ["favoris", "Favoris", Heart]
];

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState("profil");
  const [orders, setOrders] = useState([]);
  const { user, logout } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      getMyOrders().then(setOrders).catch(() => setOrders([]));
    }
  }, [user]);

  async function refreshOrders() {
    setOrders(await getMyOrders());
  }

  async function handleCancel(orderId) {
    try {
      await cancelOrder(orderId);
      await refreshOrders();
      success(`La commande n°${orderId} a été annulée.`);
    } catch (requestError) {
      error(requestError.message || "Impossible d'annuler la commande.");
    }
  }

  async function handlePay(orderId) {
    try {
      const payment = await payOrder(orderId, { method: "CARD" });
      await refreshOrders();

      if (payment.isSuccessful) {
        success(`La commande n°${orderId} est payée.`);
      } else {
        error("Paiement refusé.");
      }
    } catch (requestError) {
      error(requestError.message || "Impossible de payer la commande.");
    }
  }

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-10 lg:py-16">
      <p className="eyebrow">Mon compte</p>
      <h1 className="editorial-title mt-3 text-6xl">
        Bonjour, {user.firstName}
      </h1>

      {user.sellerStatus === "pending" && (
        <div className="mt-8 border border-[#8B6B3E] bg-[#F5F0E8] p-5">
          <p className="text-[0.6875rem] font-semibold tracking-[0.15em] uppercase text-[#8B6B3E]">
            Demande de boutique en attente
          </p>
          <p className="mt-3 text-sm leading-6">
            Votre compte client est actif. La boutique
            {user.shopName ? ` « ${user.shopName} »` : ""} doit être validée par
            notre équipe avant l&apos;ouverture de votre espace vendeur.
          </p>
        </div>
      )}

      <div className="mt-12 grid gap-10 lg:grid-cols-[260px_1fr]">
        <aside>
          <nav className="border-t border-black">
            {tabs.map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex w-full items-center gap-3 border-b border-black px-2 py-5 text-left text-[0.6875rem] font-semibold tracking-[0.12em] uppercase ${
                  activeTab === id ? "bg-black text-white" : ""
                }`}
              >
                <Icon size={17} />
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 border-b border-black px-2 py-5 text-left text-[0.6875rem] font-semibold tracking-[0.12em] uppercase text-[#B3261E]"
            >
              <LogOut size={17} />
              Déconnexion
            </button>
          </nav>
        </aside>

        <section>
          {activeTab === "profil" && <ProfileSection />}

          {activeTab === "commandes" && (
            <div>
              <h2 className="editorial-title text-4xl">Mes commandes</h2>
              <div className="mt-8 border-t border-black">
                {orders.length > 0 ? orders.map((order) => (
                  <article key={order.id} className="grid gap-4 border-b border-black py-6 sm:grid-cols-[1.2fr_1fr_1fr_auto] sm:items-center">
                    <div>
                      <p className="text-sm font-semibold">Commande n°{order.id}</p>
                      <p className="mt-1 text-xs text-[#6B6B6B]">{formatDate(order.date)}</p>
                    </div>
                    <p className="text-sm">{order.items.length} article(s)</p>
                    <span className="w-fit border border-black px-3 py-2 text-[0.625rem] font-semibold tracking-[0.1em] uppercase">
                      {order.status}
                    </span>
                    <div className="flex flex-col gap-2 sm:items-end">
                      <p className="text-sm font-semibold">{formatPrice(order.total)}</p>
                      <div className="flex gap-3">
                        {order.canPay && (
                          <button
                            type="button"
                            onClick={() => handlePay(order.id)}
                            className="text-[0.625rem] font-semibold tracking-[0.12em] uppercase underline"
                          >
                            Payer
                          </button>
                        )}
                        {order.canCancel && (
                          <button
                            type="button"
                            onClick={() => handleCancel(order.id)}
                            className="text-[0.625rem] font-semibold tracking-[0.12em] uppercase text-[#6B6B6B] underline hover:text-[#B3261E]"
                          >
                            Annuler
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                )) : (
                  <p className="border-b border-black py-8 text-sm text-[#6B6B6B]">Aucune commande pour le moment.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === "adresses" && <AddressesSection />}

          {activeTab === "favoris" && (
            <div>
              <h2 className="editorial-title text-4xl">Mes favoris</h2>
              <button type="button" onClick={() => navigate("/favoris")} className="luxury-button mt-8">
                Voir mes favoris
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}