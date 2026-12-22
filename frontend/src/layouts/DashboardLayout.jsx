import { useState } from "react";
import {
  Bell,
  ChevronLeft,
  LayoutDashboard,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Star,
  BarChart3,
  Boxes,
  Users,
  Tags,
  Tag,
  X
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import AssistantWidget from "../components/layout/AssistantWidget";
import { BRAND } from "../config/brand";
import { useAuth } from "../context/AuthContext";

const sellerLinks = [
  ["/vendeur", "Tableau de bord", LayoutDashboard],
  ["/vendeur/produits", "Mes produits", Package],
  ["/vendeur/commandes", "Commandes", ShoppingBag],
  ["/vendeur/stock", "Stock", Boxes],
  ["/vendeur/statistiques", "Statistiques", BarChart3],
  ["/vendeur/avis", "Avis clients", Star],
  ["/vendeur/parametres", "Paramètres", Settings]
];

const adminLinks = [
  ["/admin", "Tableau de bord", LayoutDashboard],
  ["/admin/utilisateurs", "Utilisateurs", Users],
  ["/admin/vendeurs", "Vendeurs", Users],
  ["/admin/produits", "Produits", Package],
  ["/admin/commandes", "Commandes", ShoppingBag],
  ["/admin/categories", "Catégories", Tags],
  ["/admin/promos", "Codes promo", Tag],
  ["/admin/avis", "Avis signalés", Star]
];

export default function DashboardLayout({ role, title, children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const links = role === "admin" ? adminLinks : sellerLinks;

  function isActive(path) {
    if (path === "/vendeur" || path === "/admin") {
      return location.pathname === path;
    }

    return location.pathname.startsWith(path);
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Fermer la navigation"
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-black text-white transition-all duration-500 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${isCollapsed ? "w-20" : "w-[260px]"}`}
      >
        <div className="flex h-20 items-center justify-between border-b border-neutral-700 px-5">
          {!isCollapsed && (
            <Link to="/" className="font-serif text-lg tracking-[0.14em]">
              {BRAND.shortName}
            </Link>
          )}

          <button
            type="button"
            aria-label="Réduire le menu"
            onClick={() => setIsCollapsed((value) => !value)}
            className="hidden lg:grid h-8 w-8 place-items-center text-neutral-300 hover:text-white"
          >
            <ChevronLeft size={18} className={isCollapsed ? "rotate-180" : ""} />
          </button>

          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setIsSidebarOpen(false)}
            className="grid h-8 w-8 place-items-center lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6">
          {links.map(([path, label, Icon]) => (
            <Link
              key={path}
              to={path}
              title={isCollapsed ? label : undefined}
              onClick={() => setIsSidebarOpen(false)}
              className={`relative flex items-center gap-4 px-6 py-4 text-[0.6875rem] font-semibold tracking-[0.12em] uppercase transition-colors ${
                isActive(path)
                  ? "border-l-2 border-[#8B6B3E] bg-neutral-900 text-white"
                  : "border-l-2 border-transparent text-neutral-400 hover:bg-neutral-900 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {!isCollapsed && <span>{label}</span>}
            </Link>
          ))}
        </nav>

        <div className="border-t border-neutral-700 p-5">
          <Link to="/" className="flex items-center gap-3 text-xs text-neutral-400 hover:text-white">
            <ChevronLeft size={16} />
            {!isCollapsed && "Retour à la boutique"}
          </Link>
        </div>
      </aside>

      <div className={`transition-all duration-500 ${isCollapsed ? "lg:ml-20" : "lg:ml-[260px]"}`}>
        <header className="flex h-20 items-center justify-between border-b border-black bg-white px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Ouvrir la navigation"
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden"
            >
              <Menu size={22} />
            </button>
            <div>
              <p className="eyebrow">{role === "admin" ? "Administration" : "Espace vendeur"}</p>
              <h1 className="mt-1 font-serif text-2xl">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button type="button" aria-label="Notifications" className="relative">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-[#8B6B3E]" />
            </button>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-black text-xs text-white">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
          </div>
        </header>

        <main className="p-5 sm:p-8">{children}</main>
      </div>
      <AssistantWidget />
    </div>
  );
}