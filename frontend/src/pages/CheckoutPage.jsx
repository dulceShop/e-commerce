import { useEffect, useState } from "react";
import { Check, ChevronLeft, LockKeyhole } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { addAddress, formatAddress, getMyAddresses } from "../api/addressApi";
import {
  createGuestOrder,
  createOrder,
  payGuestOrder,
  payOrder,
} from "../api/orderApi";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";

const steps = ["Adresse", "Livraison", "Paiement", "Confirmation"];

export default function CheckoutPage() {
  const location = useLocation();
  const couponCode = location.state?.couponCode || "";
  const initialDiscount = Number(location.state?.discount || 0);

  const [step, setStep] = useState(0);
  const [order, setOrder] = useState(null);
  const [summary, setSummary] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [saveAddress, setSaveAddress] = useState(false);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    address: "",
    city: "",
    postalCode: "",
    country: "Maroc",
    paymentMethod: "CARD",
    simulateFailure: false
  });

  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  // Un visiteur (ou un compte non client) commande sans panier serveur.
  const isGuestCheckout = !user || user.role !== "client";

  useEffect(() => {
    if (user) {
      setForm((current) => ({
        ...current,
        firstName: current.firstName || user.firstName || "",
        lastName: current.lastName || user.lastName || "",
        email: current.email || user.email || ""
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!user || user.role !== "client") {
      setSavedAddresses([]);
      return;
    }

    getMyAddresses().then(setSavedAddresses).catch(() => setSavedAddresses([]));
  }, [user]);

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function fillFromSavedAddress(addressId) {
    const saved = savedAddresses.find((item) => String(item.id) === addressId);

    if (saved) {
      setForm((current) => ({
        ...current,
        address: saved.street,
        city: saved.city,
        postalCode: saved.postalCode,
        country: saved.country
      }));
    }
  }

  function nextStep() {
    if (step === 0) {
      const required = [
        form.firstName,
        form.lastName,
        form.address,
        form.city,
        form.postalCode,
        form.country
      ];

      if (isGuestCheckout) {
        required.push(form.email);
      }

      if (required.some((value) => !String(value).trim())) {
        setMessage(
          isGuestCheckout
            ? "Veuillez remplir tous les champs, y compris votre e-mail."
            : "Veuillez remplir tous les champs de l'adresse."
        );
        return;
      }

      if (isGuestCheckout && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
        setMessage("Veuillez saisir une adresse e-mail valide.");
        return;
      }
    }

    setMessage("");
    setStep((current) => current + 1);
  }

  async function confirmOrder() {
    setIsSubmitting(true);
    setMessage("");

    try {
      let currentOrder = order;

      // La commande n'est créée qu'une fois : en cas de paiement refusé, on réessaie sur la même.
      if (!currentOrder) {
        const shippingAddress =
          `${form.firstName} ${form.lastName}, ` +
          formatAddress({
            street: form.address,
            postalCode: form.postalCode,
            city: form.city,
            country: form.country
          });

        if (isGuestCheckout) {
          currentOrder = await createGuestOrder({
            shippingAddress,
            contactName: `${form.firstName} ${form.lastName}`.trim(),
            contactEmail: form.email.trim(),
            couponCode: couponCode || undefined,
            items: items.map((item) => ({
              productId: Number(item.product.id),
              quantity: item.quantity
            }))
          });
        } else {
          currentOrder = await createOrder(shippingAddress, {
            couponCode: couponCode || undefined
          });
        }

        setOrder(currentOrder);
        setSummary({ items, total: currentOrder.total });

        await clearCart();

        if (saveAddress && !isGuestCheckout) {
          addAddress({
            street: form.address,
            city: form.city,
            postalCode: form.postalCode,
            country: form.country
          }).catch(() => {});
        }
      }

      const paymentOptions = {
        method: form.paymentMethod,
        simulateFailure: form.simulateFailure
      };
      const payment = isGuestCheckout
        ? await payGuestOrder(currentOrder.id, paymentOptions)
        : await payOrder(currentOrder.id, paymentOptions);

      if (payment.isSuccessful) {
        setStep(3);
      } else {
        setMessage(
          `Paiement refusé. Votre commande n°${currentOrder.id} est enregistrée : vous pouvez réessayer.`
        );
      }
    } catch (requestError) {
      setMessage(requestError.message || "Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const displayedItems = summary?.items ?? items;
  const displayedTotal =
    summary?.total ?? Math.max(0, subtotal - initialDiscount);

  if (items.length === 0 && !order) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-28 text-center">
        <h1 className="editorial-title text-5xl">Votre panier est vide</h1>
        <Link to="/categorie/nouveautes" className="luxury-button mt-8">
          Découvrir la collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-10 lg:py-16">
      <p className="eyebrow">Commande</p>
      <h1 className="editorial-title mt-3 text-6xl">Finaliser votre commande</h1>

      <ol className="mt-10 grid grid-cols-4 border-y border-black py-4">
        {steps.map((label, index) => (
          <li
            key={label}
            className={`text-center text-[0.625rem] font-semibold tracking-[0.1em] uppercase ${
              index <= step ? "text-black" : "text-neutral-300"
            }`}
          >
            <span
              className={`mr-2 inline-grid h-5 w-5 place-items-center rounded-full text-[0.6rem] ${
                index < step ? "bg-black text-white" : "border border-current"
              }`}
            >
              {index < step ? <Check size={12} /> : index + 1}
            </span>
            <span className="hidden sm:inline">{label}</span>
          </li>
        ))}
      </ol>

      {step === 3 ? (
        <div className="mx-auto mt-16 max-w-2xl border border-black p-8 text-center sm:p-12">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-black text-white">
            <Check size={28} />
          </div>
          <h2 className="editorial-title mt-7 text-5xl">Merci</h2>
          <p className="mt-4 text-sm leading-7 text-[#6B6B6B]">
            Votre commande n°<strong>{order.id}</strong> est payée et confirmée.
          </p>
          {isGuestCheckout ? (
            <Link to="/" className="luxury-button mt-8">
              Retour à la boutique
            </Link>
          ) : (
            <Link to="/compte" className="luxury-button mt-8">
              Voir mes commandes
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_320px]">
          <section>
            {step === 0 && (
              <div className="max-w-xl space-y-6">
                <h2 className="editorial-title text-4xl">Adresse de livraison</h2>
                {!isGuestCheckout && savedAddresses.length > 0 && (
                  <select
                    className="luxury-input"
                    defaultValue=""
                    onChange={(e) => fillFromSavedAddress(e.target.value)}
                    aria-label="Utiliser une adresse enregistrée"
                  >
                    <option value="">Utiliser une adresse enregistrée…</option>
                    {savedAddresses.map((item) => (
                      <option key={item.id} value={item.id}>
                        {formatAddress(item)}
                      </option>
                    ))}
                  </select>
                )}
                <div className="grid gap-6 sm:grid-cols-2">
                  <input className="luxury-input" placeholder="Prénom" value={form.firstName} onChange={(e) => updateField("firstName", e.target.value)} />
                  <input className="luxury-input" placeholder="Nom" value={form.lastName} onChange={(e) => updateField("lastName", e.target.value)} />
                </div>
                {isGuestCheckout && (
                  <input
                    className="luxury-input"
                    type="email"
                    placeholder="Adresse e-mail"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                  />
                )}
                <input className="luxury-input" placeholder="Adresse" value={form.address} onChange={(e) => updateField("address", e.target.value)} />
                <div className="grid gap-6 sm:grid-cols-2">
                  <input className="luxury-input" placeholder="Code postal" value={form.postalCode} onChange={(e) => updateField("postalCode", e.target.value)} />
                  <input className="luxury-input" placeholder="Ville" value={form.city} onChange={(e) => updateField("city", e.target.value)} />
                </div>
                <input className="luxury-input" placeholder="Pays" value={form.country} onChange={(e) => updateField("country", e.target.value)} />
                {isGuestCheckout ? (
                  <p className="text-xs text-[#6B6B6B]">
                    Vous commandez sans compte : votre commande reste accessible sur cet appareil pour le paiement ou l&apos;annulation.
                  </p>
                ) : (
                  <label className="flex items-center gap-3 text-sm">
                    <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />
                    Enregistrer cette adresse dans mon compte
                  </label>
                )}
              </div>
            )}

            {step === 1 && (
              <div className="max-w-xl">
                <h2 className="editorial-title text-4xl">Mode de livraison</h2>
                <label className="mt-8 flex border border-black p-5">
                  <input type="radio" checked readOnly />
                  <span className="ml-3 text-sm">Livraison standard — Offerte</span>
                </label>
              </div>
            )}

            {step === 2 && (
              <div className="max-w-xl space-y-6">
                <div className="flex items-center gap-3">
                  <h2 className="editorial-title text-4xl">Paiement</h2>
                  <LockKeyhole size={18} />
                </div>
                <p className="text-sm text-[#6B6B6B]">
                  Démonstration uniquement : aucun paiement réel n&apos;est effectué.
                </p>
                <label className="flex border border-black p-5">
                  <input type="radio" checked={form.paymentMethod === "CARD"} onChange={() => updateField("paymentMethod", "CARD")} />
                  <span className="ml-3 text-sm">Carte bancaire (simulation)</span>
                </label>
                <label className="flex border border-black p-5">
                  <input type="radio" checked={form.paymentMethod === "PAYPAL"} onChange={() => updateField("paymentMethod", "PAYPAL")} />
                  <span className="ml-3 text-sm">PayPal (simulation)</span>
                </label>
                <label className="flex items-center gap-3 text-sm text-[#6B6B6B]">
                  <input type="checkbox" checked={form.simulateFailure} onChange={(e) => updateField("simulateFailure", e.target.checked)} />
                  Simuler un paiement refusé (démonstration)
                </label>
              </div>
            )}

            {message && (
              <p role="alert" className="mt-6 max-w-xl text-sm text-[#B3261E]">
                {message}
              </p>
            )}

            <div className="mt-10 flex gap-3">
              {step > 0 && !order && (
                <button type="button" onClick={() => setStep((current) => current - 1)} className="luxury-button luxury-button--secondary">
                  <ChevronLeft size={17} className="mr-1" />
                  Retour
                </button>
              )}

              {step < 2 ? (
                <button type="button" onClick={nextStep} className="luxury-button">
                  Continuer
                </button>
              ) : (
                <button
                  type="button"
                  onClick={confirmOrder}
                  disabled={isSubmitting}
                  className="luxury-button disabled:cursor-wait disabled:opacity-50"
                >
                  {isSubmitting ? "Traitement…" : order ? "Réessayer le paiement" : "Confirmer la commande"}
                </button>
              )}
            </div>
          </section>

          <aside className="h-fit border border-black p-6">
            <p className="eyebrow">Récapitulatif</p>
            <div className="mt-5 space-y-4">
              {displayedItems.map((item) => (
                <div key={item.key} className="flex justify-between gap-4 text-sm">
                  <span>{item.product.name} × {item.quantity}</span>
                  <span>{formatPrice(item.product.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            {initialDiscount > 0 && (
              <div className="mt-5 flex justify-between text-sm text-[#8B6B3E]">
                <span>Réduction{couponCode ? ` (${couponCode})` : ""}</span>
                <span>- {formatPrice(initialDiscount)}</span>
              </div>
            )}

            <div className="mt-6 flex justify-between border-t border-black pt-5 font-semibold">
              <span>Total</span>
              <span>{formatPrice(displayedTotal)}</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
