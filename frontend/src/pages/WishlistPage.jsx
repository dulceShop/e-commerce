import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../api/productApi";
import ProductCard from "../components/ui/ProductCard";
import ProductGridSkeleton from "../components/ui/ProductGridSkeleton";
import { useWishlist } from "../context/WishlistContext";

export default function WishlistPage() {
  const [localProducts, setLocalProducts] = useState([]);
  const [isLocalLoading, setIsLocalLoading] = useState(true);
  const { productIds, isServerMode, serverProducts, isReady } = useWishlist();

  // Visiteur : les favoris sont des identifiants gardés dans le navigateur, on retrouve les produits.
  useEffect(() => {
    if (isServerMode) return;

    getProducts({ pageSize: 50 })
      .then((response) => {
        setLocalProducts(response.items.filter((product) => productIds.includes(product.id)));
      })
      .catch(() => setLocalProducts([]))
      .finally(() => setIsLocalLoading(false));
  }, [productIds, isServerMode]);

  // Client connecté : le serveur renvoie directement les produits favoris.
  const products = isServerMode ? serverProducts : localProducts;
  const isLoading = isServerMode ? !isReady : isLocalLoading;

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-10 sm:px-10 lg:py-16">
      <p className="eyebrow">Favoris</p>
      <h1 className="editorial-title mt-3 text-6xl">Votre sélection</h1>

      {isLoading ? (
        <div className="mt-12">
          <ProductGridSkeleton count={4} />
        </div>
      ) : products.length > 0 ? (
        <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-12 border-y border-black py-20 text-center">
          <h2 className="editorial-title text-4xl">Aucun favori pour le moment</h2>
          <p className="mt-4 text-sm text-[#6B6B6B]">
            Ajoutez les pièces que vous souhaitez retrouver plus tard.
          </p>
          <Link to="/categorie/nouveautes" className="luxury-button mt-7">
            Découvrir la collection
          </Link>
        </div>
      )}
    </div>
  );
}