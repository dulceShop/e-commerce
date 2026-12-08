import { useEffect, useMemo, useState } from "react";
import { Heart, Minus, Plus, Truck } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getFeaturedProducts, getProductById } from "../api/productApi";
import Accordion from "../components/ui/Accordion";
import ProductCard from "../components/ui/ProductCard";
import ProductGridSkeleton from "../components/ui/ProductGridSkeleton";
import QuantityStepper from "../components/ui/QuantityStepper";
import ReviewsSection from "../components/ui/ReviewsSection";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { useWishlist } from "../context/WishlistContext";
import { formatPrice } from "../utils/format";

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [activeImage, setActiveImage] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isVideoTab, setIsVideoTab] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const { addItem } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { success, error } = useToast();

  useEffect(() => {
    setProduct(null);
    setErrorMessage("");

    getProductById(id)
      .then((result) => {
        setProduct(result);
        setActiveImage(result.image);
        setSelectedColor(result.colors[0]?.name || "");
        setSelectedSize(result.sizes[0] || "");
      })
      .catch((requestError) => setErrorMessage(requestError.message));

    getFeaturedProducts().then((items) => {
      setRecommendations(items.filter((item) => item.id !== String(id)).slice(0, 4));
    });
  }, [id]);

  const gallery = useMemo(() => {
    if (!product) {
      return [];
    }

    return [...new Set([product.image, product.secondaryImage].filter(Boolean))];
  }, [product]);

  if (errorMessage) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-32 text-center">
        <h1 className="editorial-title text-5xl">Produit introuvable</h1>
        <p className="mt-4 text-[#6B6B6B]">{errorMessage}</p>
        <Link to="/categorie/nouveautes" className="luxury-button mt-8">
          Retour à la boutique
        </Link>
      </div>
    );
  }

  if (!product) {
    return <div className="mx-auto max-w-[1600px] px-5 py-16 sm:px-10"><ProductGridSkeleton count={2} /></div>;
  }

  const liked = isWishlisted(product.id);

  async function handleAddToCart() {
    if (product.sizes.length > 0 && !selectedSize) {
      error("Veuillez sélectionner une taille.");
      return;
    }

    try {
      await addItem(product, {
        size: selectedSize,
        color: selectedColor,
        quantity
      });

      success(`${product.name} a été ajouté au panier.`);
    } catch (requestError) {
      error(requestError.message || "Impossible d'ajouter ce produit au panier.");
    }
  }

  function handleWishlist() {
    toggleWishlist(product.id);
    success(liked ? "Produit retiré des favoris." : "Produit ajouté aux favoris.");
  }

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-8 sm:px-10 lg:py-12">
      <nav className="mb-8 text-xs text-[#6B6B6B]" aria-label="Fil d’Ariane">
        <Link to="/" className="hover:text-black">Accueil</Link>
        <span className="mx-2">/</span>
        <Link to={`/categorie/${product.categories[0]}`} className="hover:text-black">
          {product.categories[0]}
        </Link>
        <span className="mx-2">/</span>
        <span>{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.75fr)] lg:gap-16">
        <section>
          <div className="flex gap-3">
            <div className="hidden w-20 shrink-0 flex-col gap-3 md:flex">
              {gallery.map((image) => (
                <button
                  key={image}
                  type="button"
                  className={`aspect-[3/4] overflow-hidden border ${
                    activeImage === image && !isVideoTab ? "border-black" : "border-transparent"
                  }`}
                  onClick={() => {
                    setActiveImage(image);
                    setIsVideoTab(false);
                  }}
                >
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </button>
              ))}

              {product.video && (
                <button
                  type="button"
                  className={`aspect-[3/4] border text-[0.625rem] font-semibold tracking-[0.12em] uppercase ${
                    isVideoTab ? "border-black" : "border-transparent"
                  }`}
                  onClick={() => setIsVideoTab(true)}
                >
                  Vidéo
                </button>
              )}
            </div>

            <div className="group relative aspect-[3/4] flex-1 overflow-hidden bg-[#F5F0E8]">
              {isVideoTab && product.video ? (
                <video controls muted playsInline className="h-full w-full object-cover">
                  <source src={product.video} type="video/mp4" />
                </video>
              ) : (
                <img
                  src={activeImage}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  onError={(event) => {
                    event.currentTarget.style.opacity = "0";
                  }}
                />
              )}
            </div>
          </div>

          <div className="mt-3 flex gap-3 overflow-x-auto md:hidden">
            {gallery.map((image) => (
              <button
                key={image}
                type="button"
                className={`h-20 w-16 shrink-0 overflow-hidden border ${
                  activeImage === image && !isVideoTab ? "border-black" : "border-transparent"
                }`}
                onClick={() => {
                  setActiveImage(image);
                  setIsVideoTab(false);
                }}
              >
                <img src={image} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </section>

        <section className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Référence {product.reference}</p>
          <div className="mt-4 flex items-start justify-between gap-5">
            <h1 className="editorial-title text-5xl leading-none">{product.name}</h1>
            <button
              type="button"
              aria-label="Ajouter aux favoris"
              aria-pressed={liked}
              onClick={handleWishlist}
              className="grid h-11 w-11 shrink-0 place-items-center border border-black transition-colors hover:bg-black hover:text-white"
            >
              <Heart size={19} fill={liked ? "currentColor" : "none"} />
            </button>
          </div>

          <p className="mt-5 text-lg">{formatPrice(product.price)}</p>
          <p className="mt-6 text-sm leading-7 text-[#6B6B6B]">{product.description}</p>

          {product.colors.length > 0 && (
            <div className="mt-9">
              <p className="eyebrow mb-4">Couleur — {selectedColor}</p>
              <div className="flex gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    title={color.name}
                    aria-label={`Choisir la couleur ${color.name}`}
                    onClick={() => setSelectedColor(color.name)}
                    className={`grid h-9 w-9 place-items-center rounded-full border ${
                      selectedColor === color.name ? "border-black" : "border-transparent"
                    }`}
                  >
                    <span
                      className="block h-6 w-6 rounded-full border border-black/20"
                      style={{ backgroundColor: color.hex }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes.length > 0 && (
            <div className="mt-8">
              <label htmlFor="product-size" className="eyebrow mb-4 block">
                Taille
              </label>
              <select
                id="product-size"
                value={selectedSize}
                onChange={(event) => setSelectedSize(event.target.value)}
                className="w-full border border-black bg-white px-4 py-4 text-sm outline-none"
              >
                {product.sizes.map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between">
            <p className="eyebrow">Quantité</p>
            <QuantityStepper
              value={quantity}
              max={product.stock}
              onChange={setQuantity}
            />
          </div>

          <button type="button" className="luxury-button mt-8 w-full" onClick={handleAddToCart}>
            Ajouter au panier
          </button>

          <button
            type="button"
            className="luxury-button luxury-button--secondary mt-3 w-full"
            onClick={handleWishlist}
          >
            {liked ? "Retirer des favoris" : "Ajouter aux favoris"}
          </button>

          <div className="mt-5 flex items-center gap-3 text-xs text-[#6B6B6B]">
            <Truck size={17} />
            Livraison offerte et retours gratuits.
          </div>

          <div className="mt-10">
            <Accordion
              items={[
                { title: "Description", content: product.longDescription },
                ...(product.material ? [{ title: "Matières", content: product.material }] : []),
                {
                  title: "Livraison et retours",
                  content: "Livraison standard offerte. Retours gratuits sous 30 jours."
                }
              ]}
            />
          </div>
        </section>
      </div>

      <ReviewsSection productId={product.id} />

      {recommendations.length > 0 && (
        <section className="mt-24 border-t border-black pt-12">
          <p className="eyebrow">Sélection</p>
          <h2 className="editorial-title mt-3 text-5xl">Vous aimerez aussi</h2>
          <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-4">
            {recommendations.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}