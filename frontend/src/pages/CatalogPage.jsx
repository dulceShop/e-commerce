import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Filter, SlidersHorizontal, X } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { getProducts } from "../api/productApi";
import ProductCard from "../components/ui/ProductCard";
import ProductGridSkeleton from "../components/ui/ProductGridSkeleton";

const categoryNames = {
  nouveautes: "Nouveautés",
  femme: "Femme",
  homme: "Homme",
  sacs: "Sacs",
  voyage: "Voyage",
  accessoires: "Accessoires",
  cadeaux: "Cadeaux"
};

const availableColors = ["noir", "ivoire", "sable", "cognac", "marine", "bordeaux", "anthracite", "camel", "or", "brun"];
const availableMaterials = ["Cuir", "Soie", "Laine", "Toile", "Polycarbonate"];

function FilterContent({ filters, onChange, onReset }) {
  function toggleArrayValue(key, value) {
    const currentValues = filters[key];
    onChange({
      ...filters,
      [key]: currentValues.includes(value)
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value]
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow mb-4">Prix</p>
        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            min="0"
            placeholder="Min."
            value={filters.minPrice}
            onChange={(event) => onChange({ ...filters, minPrice: event.target.value })}
            className="luxury-input"
          />
          <input
            type="number"
            min="0"
            placeholder="Max."
            value={filters.maxPrice}
            onChange={(event) => onChange({ ...filters, maxPrice: event.target.value })}
            className="luxury-input"
          />
        </div>
      </div>

      <div>
        <p className="eyebrow mb-4">Couleur</p>
        <div className="flex flex-wrap gap-2">
          {availableColors.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => toggleArrayValue("colors", color)}
              className={`border px-3 py-2 text-[0.625rem] font-semibold tracking-[0.12em] uppercase ${
                filters.colors.includes(color)
                  ? "border-black bg-black text-white"
                  : "border-black bg-white"
              }`}
            >
              {color}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="eyebrow mb-4">Matière</p>
        <div className="flex flex-wrap gap-2">
          {availableMaterials.map((material) => (
            <button
              key={material}
              type="button"
              onClick={() => toggleArrayValue("materials", material)}
              className={`border px-3 py-2 text-[0.625rem] font-semibold tracking-[0.12em] uppercase ${
                filters.materials.includes(material)
                  ? "border-black bg-black text-white"
                  : "border-black bg-white"
              }`}
            >
              {material}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="text-[0.6875rem] font-semibold tracking-[0.15em] uppercase underline"
        onClick={onReset}
      >
        Réinitialiser les filtres
      </button>
    </div>
  );
}

export default function CatalogPage() {
  const { slug = "nouveautes" } = useParams();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [sort, setSort] = useState("newest");
  const [filters, setFilters] = useState({
    colors: [],
    materials: [],
    minPrice: "",
    maxPrice: ""
  });

  const query = useMemo(
    () => new URLSearchParams(location.search).get("q") || "",
    [location.search],
  );

  const category = slug === "nouveautes" ? "" : slug;

  async function loadProducts(nextPage = 1, append = false) {
    setIsLoading(true);

    try {
      const response = await getProducts({
        category,
        search: query,
        colors: filters.colors,
        materials: filters.materials,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        sort,
        page: nextPage,
        pageSize: 8
      });

      setProducts((currentProducts) =>
        append ? [...currentProducts, ...response.items] : response.items,
      );
      setHasMore(response.hasMore);
      setPage(nextPage);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadProducts(1);
  }, [category, query, sort, filters]);

  function resetFilters() {
    setFilters({
      colors: [],
      materials: [],
      minPrice: "",
      maxPrice: ""
    });
  }

  const title = query ? `Résultats pour « ${query} »` : categoryNames[slug] || "Catalogue";

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-10 sm:px-10 lg:py-16">
      <nav className="mb-8 text-xs text-[#6B6B6B]" aria-label="Fil d’Ariane">
        <Link to="/" className="hover:text-black">Accueil</Link>
        <span className="mx-2">/</span>
        <span>{title}</span>
      </nav>

      <div className="flex flex-col gap-6 border-b border-black pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Collection</p>
          <h1 className="editorial-title mt-3 text-5xl sm:text-6xl">{title}</h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="flex items-center gap-2 border border-black px-4 py-3 text-[0.6875rem] font-semibold tracking-[0.13em] uppercase lg:hidden"
          >
            <Filter size={16} />
            Filtres
          </button>

          <label className="relative flex items-center border border-black px-3">
            <span className="sr-only">Trier les produits</span>
            <SlidersHorizontal size={16} className="mr-2" />
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="appearance-none bg-white py-3 pr-7 text-[0.6875rem] font-semibold tracking-[0.1em] uppercase outline-none"
            >
              <option value="newest">Nouveautés</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
            </select>
            <ChevronDown size={14} className="pointer-events-none absolute right-3" />
          </label>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <FilterContent filters={filters} onChange={setFilters} onReset={resetFilters} />
        </aside>

        <div>
          {isLoading && products.length === 0 ? (
            <ProductGridSkeleton />
          ) : products.length > 0 ? (
            <>
              <p className="mb-6 text-sm text-[#6B6B6B]">{products.length} pièces affichées</p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-3 lg:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
          ) : (
            <div className="border-y border-black py-20 text-center">
              <h2 className="editorial-title text-4xl">Aucune pièce trouvée</h2>
              <p className="mt-4 text-sm text-[#6B6B6B]">
                Modifiez vos filtres ou découvrez nos nouveautés.
              </p>
              <button type="button" onClick={resetFilters} className="luxury-button mt-6">
                Réinitialiser
              </button>
            </div>
          )}

          {hasMore && (
            <div className="mt-12 text-center">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => loadProducts(page + 1, true)}
                className="luxury-button disabled:cursor-wait disabled:opacity-50"
              >
                {isLoading ? "Chargement…" : "Charger plus"}
              </button>
            </div>
          )}
        </div>
      </div>

      {isDrawerOpen && (
        <div className="fixed inset-0 z-[95] lg:hidden">
          <button
            type="button"
            aria-label="Fermer les filtres"
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsDrawerOpen(false)}
          />
          <aside className="relative ml-auto h-full w-full max-w-sm overflow-y-auto bg-white p-6">
            <div className="mb-10 flex items-center justify-between">
              <p className="eyebrow">Filtres</p>
              <button
                type="button"
                aria-label="Fermer les filtres"
                onClick={() => setIsDrawerOpen(false)}
              >
                <X size={23} />
              </button>
            </div>
            <FilterContent filters={filters} onChange={setFilters} onReset={resetFilters} />
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              className="luxury-button mt-10 w-full"
            >
              Voir les produits
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}