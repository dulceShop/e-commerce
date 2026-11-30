import { useState } from "react";
import { Check, ChevronLeft, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";
import { createOrder } from "../api/orderApi";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";

const steps = ["Adresse", "Livraison", "Paiement", "Confirmation"];

export default function CheckoutPage() {
  const [step, setStep] = useState(0);
  const [order, setOrder] = useState(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    postalCode: "",
    delivery: "standard",
    cardName: "",
    cardNumber: ""
  });

  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function nextStep() {
    if (
      step === 0 &&
      (!form.firstName || !form.lastName || !form.address || !form.city || !form.postalCode)
    ) {
      return;
    }

    if (step === 2 && (!form.cardName || !form.cardNumber)) {
      return;
    }

    setStep((current) => current + 1);
  }

  async function confirmOrder() {
    const createdOrder = await createOrder({
      user,
      cartItems: items,
      total: subtotal
    });

    setOrder(createdOrder);
    clearCart();
    setStep(3);
  }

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
            Votre commande <strong>{order.id}</strong> a été confirmée.
          </p>
          <Link to="/compte" className="luxury-button mt-8">
            Voir mes commandes
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_320px]">
          <section>
            {step === 0 && (
              <div className="max-w-xl space-y-6">
                <h2 className="editorial-title text-4xl">Adresse de livraison</h2>
                <div className="grid gap-6 sm:grid-cols-2">
                  <input className="luxury-input" placeholder="Prénom" value={form.firstName} onChange={(e) => updateField("firstName", e.target.value)} />
                  <input className="luxury-input" placeholder="Nom" value={form.lastName} onChange={(e) => updateField("lastName", e.target.value)} />
                </div>
                <input className="luxury-input" placeholder="Adresse" value={form.address} onChange={(e) => updateField("address", e.target.value)} />
                <div className="grid gap-6 sm:grid-cols-2">
                  <input className="luxury-input" placeholder="Code postal" value={form.postalCode} onChange={(e) => updateField("postalCode", e.target.value)} />
                  <input className="luxury-input" placeholder="Ville" value={form.city} onChange={(e) => updateField("city", e.target.value)} />
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="max-w-xl">
                <h2 className="editorial-title text-4xl">Mode de livraison</h2>
                <label className="mt-8 flex border border-black p-5">
                  <input type="radio" checked={form.delivery === "standard"} onChange={() => updateField("delivery", "standard")} />
                  <span className="ml-3 text-sm">Livraison standard — Offerte</span>
                </label>
                <label className="mt-3 flex border border-black p-5">
                  <input type="radio" checked={form.delivery === "express"} onChange={() => updateField("delivery", "express")} />
                  <span className="ml-3 text-sm">Livraison express — 25 €</span>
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
                <input className="luxury-input" placeholder="Nom figurant sur la carte" value={form.cardName} onChange={(e) => updateField("cardName", e.target.value)} />
                <input className="luxury-input" placeholder="Numéro de carte" value={form.cardNumber} onChange={(e) => updateField("cardNumber", e.target.value)} />
              </div>
            )}

            <div className="mt-10 flex gap-3">
              {step > 0 && (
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
                <button type="button" onClick={confirmOrder} className="luxury-button">
                  Confirmer la commande
                </button>
              )}
            </div>
          </section>

          <aside className="h-fit border border-black p-6">
            <p className="eyebrow">Récapitulatif</p>
            <div className="mt-5 space-y-4">
              {items.map((item) => (
                <div key={item.key} className="flex justify-between gap-4 text-sm">
                  <span>{item.product.name} × {item.quantity}</span>
                  <span>{formatPrice(item.product.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-between border-t border-black pt-5 font-semibold">
              <span>Total</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}