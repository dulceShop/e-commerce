import { Route, Routes } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import ProtectedRoute from "./components/routing/ProtectedRoute";

import HomePage from "./pages/HomePage";
import CatalogPage from "./pages/CatalogPage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import WishlistPage from "./pages/WishlistPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import AccountPage from "./pages/AccountPage";
import ServiceClientPage from "./pages/ServiceClientPage";
import MaisonPage from "./pages/MaisonPage";
import LegalPage from "./pages/LegalPage";
import NotFoundPage from "./pages/NotFoundPage";
import SellerDashboardPage from "./pages/SellerDashboardPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/categorie/:slug" element={<CatalogPage />} />
        <Route path="/produit/:id" element={<ProductPage />} />
        <Route path="/panier" element={<CartPage />} />
        <Route path="/favoris" element={<WishlistPage />} />
        <Route path="/connexion" element={<LoginPage />} />
        <Route path="/inscription" element={<RegisterPage />} />
        <Route path="/mot-de-passe-oublie" element={<ForgotPasswordPage />} />
        <Route path="/service-client" element={<ServiceClientPage />} />
        <Route path="/la-maison" element={<MaisonPage />} />
        <Route path="/mentions-legales" element={<LegalPage />} />

        <Route
          path="/commande"
          element={
            <ProtectedRoute allowedRoles={["client"]}>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/compte"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route
        path="/vendeur"
        element={
          <ProtectedRoute allowedRoles={["vendeur"]}>
            <SellerDashboardPage section="dashboard" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/vendeur/produits"
        element={
          <ProtectedRoute allowedRoles={["vendeur"]}>
            <SellerDashboardPage section="produits" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/vendeur/commandes"
        element={
          <ProtectedRoute allowedRoles={["vendeur"]}>
            <SellerDashboardPage section="commandes" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/vendeur/stock"
        element={
          <ProtectedRoute allowedRoles={["vendeur"]}>
            <SellerDashboardPage section="stock" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/vendeur/statistiques"
        element={
          <ProtectedRoute allowedRoles={["vendeur"]}>
            <SellerDashboardPage section="statistiques" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/vendeur/avis"
        element={
          <ProtectedRoute allowedRoles={["vendeur"]}>
            <SellerDashboardPage section="avis" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/vendeur/parametres"
        element={
          <ProtectedRoute allowedRoles={["vendeur"]}>
            <SellerDashboardPage section="parametres" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboardPage section="dashboard" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/utilisateurs"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboardPage section="utilisateurs" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/vendeurs"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboardPage section="vendeurs" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/produits"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboardPage section="produits" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/commandes"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboardPage section="commandes" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/categories"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboardPage section="categories" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/contenu"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboardPage section="contenu" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/avis"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboardPage section="avis" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/parametres"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboardPage section="parametres" />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;