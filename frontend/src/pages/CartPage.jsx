import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Tag, Trash2 } from "lucide-react";
import QuantityStepper from "../components/ui/QuantityStepper";
import { validateCoupon } from "../api/couponApi";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";
import { useState } from "react";
import { useToast } from "../context/ToastContext";

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const { user } = useAuth();
  const [promoCode, setPromoCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);
  const navigate = useNavigate();
  const { success, error } = useToast();

  // Seul un compte client peut passer commande : un visiteur est envoyé vers la connexion.
  const canOrder = user?.role === "client";

  // La remise suit le sous-total : elle se recalcule si la quantité change.
  const discount = appliedCoupon
    ? Math.round((subtotal * appliedCoupon.discountPercent) / 100)
    : 0;
  const total = Math.max(0, subtotal - discount);

  function handleCheckout() {
    const checkoutState = {
      total,
      discount,
      couponCode: appliedCoupon?.code ?? "",
    };

    if (canOrder) {
      navigate("/commande", { state: checkoutState });
      return;
    }

    navigate("/connexion", {
      state: { redirectTo: "/commande", redirectState: checkoutState },
    });
  }

  async function handleCartAction(action) {
    try {
      await action();
    } catch (requestError) {
      error(requestError.message || "Impossible de modifier le panier.");
    }
  }

  async function applyPromo(event) {
    event.preventDefault();

    const code = promoCode.trim();

    if (!code) {
      setAppliedCoupon(null);
      return;
    }

    setIsApplyingPromo(true);

    try {
      const coupon = await validateCoupon(code);
      setAppliedCoupon({
        code: coupon.code,
        discountPercent: coupon.discountPercent,
      });
      success(`Le code ${coupon.code} a été appliqué (-${coupon.discountPercent} %).`);
    } catch (requestError) {
      setAppliedCoupon(null);
      error(requestError.message || "Ce code promotionnel n'est pas valide.");
    } finally {
      setIsApplyingPromo(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-28 text-center">
        <p className="eyebrow">Panier</p>
        <h1 className="editorial-title mt-4 text-6xl">Votre panier est vide</h1>
        <p className="mt-5 text-sm leading-7 text-[#6B6B6B]">
          Découvrez nos pièces pensées pour accompagner chaque voyage.
        </p>
        <Link to="/categorie/nouveautes" className="luxury-button mt-8">
          Découvrir la collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-10 lg:py-16">
      <p className="eyebrow">Panier</p>
      <h1 className="editorial-title mt-3 text-6xl">Votre sélection</h1>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_380px]">
        <section>
          <div className="border-t border-black">
            {items.map((item) => (
              <article key={item.key} className="grid grid-cols-[96px_1fr] gap-4 border-b border-black py-5 sm:grid-cols-[130px_1fr_auto] sm:gap-6">
                <Link to={`/produit/${item.product.id}`} className="aspect-[3/4] overflow-hidden bg-[#F5F0E8]">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.opacity = "0";
                    }}
                  />
                </Link>

                <div className="flex flex-col">
                  <div className="flex justify-between gap-3">
                    <div>
                      <Link to={`/produit/${item.product.id}`} className="text-sm font-semibold tracking-[0.1em] uppercase">
                        {item.product.name}
                      </Link>
                      {[item.color, item.size]
                        .filter((value) => value && value !== "Standard" && value !== "Unique")
                        .join(" · ") && (
                        <p className="mt-2 text-xs text-[#6B6B6B]">
                          {[item.color, item.size]
                            .filter((value) => value && value !== "Standard" && value !== "Unique")
                            .join(" · ")}
                        </p>
                      )}
                    </div>
                    <p className="text-sm sm:hidden">{formatPrice(item.product.price * item.quantity)}</p>
                  </div>

                  <div className="mt-auto flex items-end justify-between pt-5">
                    <QuantityStepper
                      value={item.quantity}
                      max={item.product.stock}
                      onChange={(quantity) => handleCartAction(() => updateQuantity(item.key, quantity))}
                    />
                    <button
                      type="button"
                      onClick={() => handleCartAction(() => removeItem(item.key))}
                      className="flex items-center gap-2 text-[0.625rem] font-semibold tracking-[0.12em] uppercase text-[#6B6B6B] hover:text-[#B3261E]"
                    >
                      <Trash2 size={15} />
                      Retirer
                    </button>
                  </div>
                </div>

                <p className="hidden pt-1 text-sm sm:block">
                  {formatPrice(item.product.price * item.quantity)}
                </p>
              </article>
            ))}
          </div>
        </section>

        <aside className="h-fit border border-black p-6 lg:sticky lg:top-28">
          <h2 className="editorial-title text-4xl">Récapitulatif</h2>

          <div className="mt-7 space-y-4 border-y border-black py-5 text-sm">
            <div className="flex justify-between">
              <span>Sous-total</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Livraison</span>
              <span>Offerte</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#8B6B3E]">
                <span>Réduction</span>
                <span>- {formatPrice(discount)}</span>
              </div>
            )}
          </div>

          <div className="mt-5 flex justify-between text-base font-semibold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>

          <form onSubmit={applyPromo} className="mt-8">
            <label htmlFor="promo-code" className="eyebrow mb-3 block">
              Code promotionnel
            </label>
            <div className="flex border-b border-black">
              <Tag size={16} className="mt-3 mr-2" />
              <input
                id="promo-code"
                value={promoCode}
                onChange={(event) => setPromoCode(event.target.value)}
                placeholder="Votre code"
                className="min-w-0 flex-1 py-3 text-sm outline-none"
              />
              <button type="submit" disabled={isApplyingPromo} className="text-[0.625rem] font-semibold tracking-[0.12em] uppercase disabled:opacity-50">
                {isApplyingPromo ? "…" : "Appliquer"}
              </button>
            </div>
            {appliedCoupon && (
              <p className="mt-3 text-xs text-[#8B6B3E]">
                Code {appliedCoupon.code} appliqué (-{appliedCoupon.discountPercent} %)
              </p>
            )}
          </form>

          <button
            type="button"
            onClick={handleCheckout}
            className="luxury-button mt-8 w-full"
          >
            {canOrder ? "Passer la commande" : "Se connecter pour commander"}
            <ArrowRight size={16} className="ml-3" />
          </button>
        </aside>
      </div>
    </div>
  );
}