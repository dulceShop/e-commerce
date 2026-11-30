import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { getProductSuggestions } from "../../api/productApi";
import { formatPrice } from "../../utils/format";

const popularSearches = ["Malle", "Sac", "Voyage", "Soie", "Cadeaux"];

export default function SearchOverlay({ isOpen, onClose }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    let isCurrent = true;

    if (!isOpen) {
      setQuery("");
      setSuggestions([]);
      return undefined;
    }

    getProductSuggestions(query).then((result) => {
      if (isCurrent) {
        setSuggestions(result);
      }
    });

    return () => {
      isCurrent = false;
    };
  }, [isOpen, query]);

  if (!isOpen) {
    return null;
  }

  function submitSearch(event) {
    event.preventDefault();

    if (!query.trim()) {
      return;
    }

    navigate(`/categorie/nouveautes?q=${encodeURIComponent(query.trim())}`);
    onClose();
  }

  return (
    <div className="fixed inset-x-0 top-0 z-[80] border-b border-black bg-white px-5 pt-6 pb-10 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 flex justify-end">
          <button
            type="button"
            aria-label="Fermer la recherche"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center border border-black transition-colors hover:bg-black hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={submitSearch}>
          <label htmlFor="global-search" className="sr-only">
            Rechercher un produit
          </label>
          <div className="flex items-center gap-4 border-b border-black">
            <Search size={24} />
            <input
              id="global-search"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Que recherchez-vous ?"
              className="w-full py-4 font-serif text-4xl font-light outline-none placeholder:text-neutral-300"
            />
          </div>
        </form>

        {suggestions.length > 0 && (
          <div className="mt-8">
            <p className="eyebrow mb-4">Suggestions</p>
            <ul className="divide-y divide-neutral-200">
              {suggestions.map((product) => (
                <li key={product.id}>
                  <Link
                    to={`/produit/${product.id}`}
                    onClick={onClose}
                    className="flex items-center gap-4 py-3"
                  >
                    <div className="h-16 w-12 shrink-0 bg-[#F5F0E8]">
                      <img
                        src={product.image}
                        alt=""
                        className="h-full w-full object-cover"
                        onError={(event) => {
                          event.currentTarget.style.opacity = "0";
                        }}
                      />
                    </div>
                    <span className="flex-1 text-sm">{product.name}</span>
                    <span className="text-sm">{formatPrice(product.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-10">
          <p className="eyebrow mb-4">Recherches populaires</p>
          <div className="flex flex-wrap gap-3">
            {popularSearches.map((search) => (
              <button
                key={search}
                type="button"
                className="border border-black px-4 py-2 text-[0.6875rem] font-semibold tracking-[0.12em] uppercase transition-colors hover:bg-black hover:text-white"
                onClick={() => setQuery(search)}
              >
                {search}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}