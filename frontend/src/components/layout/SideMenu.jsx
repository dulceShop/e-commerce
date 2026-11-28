import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Link } from "react-router-dom";
import { BRAND } from "../../config/brand";
import { useAuth } from "../../context/AuthContext";

const menuItems = [
  { label: "Nouveautés", to: "/categorie/nouveautes" },
  {
    label: "Femme",
    children: [
      { label: "Prêt-à-porter", to: "/categorie/femme" },
      { label: "Sacs", to: "/categorie/sacs" },
      { label: "Accessoires", to: "/categorie/accessoires" }
    ]
  },
  {
    label: "Homme",
    children: [
      { label: "Prêt-à-porter", to: "/categorie/homme" },
      { label: "Sacs", to: "/categorie/sacs" },
      { label: "Accessoires", to: "/categorie/accessoires" }
    ]
  },
  { label: "Sacs", to: "/categorie/sacs" },
  { label: "Voyage", to: "/categorie/voyage" },
  { label: "Cadeaux", to: "/categorie/cadeaux" },
  { label: "La Maison", to: "/la-maison" }
];

export default function SideMenu({ isOpen, onClose }) {
  const [activeMenu, setActiveMenu] = useState(null);
  const panelRef = useRef(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!isOpen) {
      setActiveMenu(null);
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timeout = window.setTimeout(() => {
      panelRef.current?.querySelector("button, a")?.focus();
    }, 50);

    function handleKeyboard(event) {
      if (event.key === "Escape") {
        onClose();
      }

      if (event.key === "Tab" && panelRef.current) {
        const focusableElements = panelRef.current.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled])',
        );

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement?.focus();
        }

        if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement?.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyboard);

    return () => {
      window.clearTimeout(timeout);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyboard);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const displayedItems = activeMenu ? activeMenu.children : menuItems;

  return (
    <div className="fixed inset-0 z-[90]" role="presentation">
      <button
        type="button"
        aria-label="Fermer le menu"
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />

      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu principal"
        className="relative h-full w-full max-w-[420px] overflow-y-auto bg-white p-6 sm:p-9"
      >
        <div className="mb-16 flex items-center justify-between">
          <span className="font-serif text-2xl tracking-[0.12em]">{BRAND.shortName}</span>
          <button
            type="button"
            aria-label="Fermer le menu"
            className="grid h-10 w-10 place-items-center border border-black transition-colors hover:bg-black hover:text-white"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        {activeMenu && (
          <button
            type="button"
            onClick={() => setActiveMenu(null)}
            className="mb-7 flex items-center gap-2 text-[0.6875rem] font-semibold tracking-[0.15em] uppercase"
          >
            <ChevronLeft size={16} />
            Retour
          </button>
        )}

        <nav aria-label="Navigation principale">
          <ul className="space-y-5">
            {displayedItems.map((item) => (
              <li key={item.label}>
                {item.children ? (
                  <button
                    type="button"
                    className="flex w-full items-center justify-between text-left font-serif text-4xl font-light"
                    onClick={() => setActiveMenu(item)}
                  >
                    {item.label}
                    <ChevronRight size={24} />
                  </button>
                ) : (
                  <Link
                    to={item.to}
                    onClick={onClose}
                    className="flex items-center justify-between font-serif text-4xl font-light"
                  >
                    {item.label}
                    <ChevronRight size={24} />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-20 border-t border-black pt-7">
          <div className="flex flex-col gap-4 text-[0.6875rem] font-semibold tracking-[0.13em] uppercase">
            <Link to="/service-client" onClick={onClose}>
              Service client
            </Link>
            <Link to={user ? "/compte" : "/connexion"} onClick={onClose}>
              {user ? "Mon compte" : "Connexion"}
            </Link>
            <Link to="/inscription?role=vendeur" onClick={onClose}>
              Devenir vendeur
            </Link>
          </div>

          <p className="mt-10 text-xs text-[#6B6B6B]">{BRAND.locale}</p>
        </div>
      </aside>
    </div>
  );
}