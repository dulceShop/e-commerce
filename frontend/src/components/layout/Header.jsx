import { useEffect, useState } from "react";
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  ChevronDown,
  LogOut
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { BRAND } from "../../config/brand";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";

function HeaderIcon({ children, label, to, count, onClick }) {
  const content = (
    <>
      {children}
      {typeof count === "number" && count > 0 && (
        <span className="absolute -top-2 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-black px-1 text-[0.55rem] text-white">
          {count}
        </span>
      )}
    </>
  );

  const className =
    "relative grid h-10 w-10 place-items-center transition-opacity hover:opacity-60";

  if (to) {
    return (
      <Link aria-label={label} to={to} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" aria-label={label} onClick={onClick} className={className}>
      {content}
    </button>
  );
}

export default function Header({ onMenuOpen, onSearchOpen }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();

  const isHome = location.pathname === "/";
  const isTransparent = isHome && !isScrolled;

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 30);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsAccountMenuOpen(false);
  }, [location.pathname]);

  const headerColor = isTransparent ? "text-white" : "text-black";
  const background = isTransparent ? "bg-transparent" : "bg-white border-b border-black";

  function handleLogout() {
    logout();
    setIsAccountMenuOpen(false);
  }

  return (
    <header className={`sticky top-0 z-50 transition-colors duration-500 ${background}`}>
      <div className={`mx-auto flex h-20 max-w-[1600px] items-center justify-between px-4 sm:px-8 ${headerColor}`}>
        <button
          type="button"
          aria-label="Ouvrir le menu"
          aria-expanded={false}
          onClick={onMenuOpen}
          className="flex items-center gap-2 text-[0.6875rem] font-semibold tracking-[0.15em] uppercase"
        >
          <Menu size={20} />
          <span className="hidden sm:inline">Menu</span>
        </button>

        <Link
          to="/"
          className="absolute left-1/2 -translate-x-1/2 font-serif text-xl tracking-[0.18em] sm:text-2xl"
          aria-label="Retour à l'accueil"
        >
          {BRAND.name}
        </Link>

        <div className="flex items-center gap-1">
          <HeaderIcon label="Rechercher" onClick={onSearchOpen}>
            <Search size={19} />
          </HeaderIcon>

          <HeaderIcon label="Favoris" to="/favoris" count={wishlistCount}>
            <Heart size={19} />
          </HeaderIcon>

          <div className="relative">
            {user ? (
              <>
                <button
                  type="button"
                  aria-label="Ouvrir le menu du compte"
                  aria-expanded={isAccountMenuOpen}
                  onClick={() => setIsAccountMenuOpen((value) => !value)}
                  className="flex h-10 items-center gap-1 px-1"
                >
                  <UserRound size={19} />
                  <ChevronDown size={13} className="hidden sm:block" />
                </button>

                {isAccountMenuOpen && (
                  <div className="absolute right-0 top-12 w-52 border border-black bg-white p-2 text-black">
                    <Link
                      to={
                        user.role === "vendeur"
                          ? "/vendeur"
                          : user.role === "admin"
                            ? "/admin"
                            : "/compte"
                      }
                      className="block px-3 py-3 text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#F5F0E8]"
                    >
                      {user.firstName} — Mon espace
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-3 py-3 text-left text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#F5F0E8]"
                    >
                      <LogOut size={15} />
                      Déconnexion
                    </button>
                  </div>
                )}
              </>
            ) : (
              <HeaderIcon label="Connexion" to="/connexion">
                <UserRound size={19} />
              </HeaderIcon>
            )}
          </div>

          <HeaderIcon label="Panier" to="/panier" count={itemCount}>
            <ShoppingBag size={19} />
          </HeaderIcon>
        </div>
      </div>
    </header>
  );
}