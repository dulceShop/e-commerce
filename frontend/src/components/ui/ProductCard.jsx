import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext";
import { useToast } from "../../context/ToastContext";
import { formatPrice } from "../../utils/format";

export default function ProductCard({ product, priority = false }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { success } = useToast();
  const liked = isWishlisted(product.id);

  function handleWishlist(event) {
    event.preventDefault();
    event.stopPropagation();

    toggleWishlist(product.id);
    success(liked ? "Produit retiré des favoris." : "Produit ajouté aux favoris.");
  }

  return (
    <article className="group relative">
      <Link to={`/produit/${product.id}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-[#F5F0E8]">
          <img
            src={product.image}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            onError={(event) => {
              event.currentTarget.style.opacity = "0";
            }}
          />

          {product.secondaryImage && (
            <img
              src={product.secondaryImage}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          )}

          <button
            type="button"
            aria-label={
              liked
                ? `Retirer ${product.name} des favoris`
                : `Ajouter ${product.name} aux favoris`
            }
            aria-pressed={liked}
            onClick={handleWishlist}
            className="absolute top-3 right-3 grid h-9 w-9 place-items-center bg-white transition-colors hover:bg-black hover:text-white"
          >
            <Heart size={17} fill={liked ? "currentColor" : "none"} />
          </button>
        </div>

        <div className="flex items-start justify-between gap-3 pt-4">
          <div>
            <h3 className="text-[0.6875rem] font-semibold tracking-[0.12em] uppercase">
              {product.name}
            </h3>
            <p className="mt-2 text-xs text-[#6B6B6B]">{product.categoryName}</p>
          </div>
          <p className="shrink-0 text-sm">{formatPrice(product.price)}</p>
        </div>
      </Link>
    </article>
  );
}