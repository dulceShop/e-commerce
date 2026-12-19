import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loginRequest, refreshCurrentUser, registerRequest } from "../api/authApi";
import { AUTH_EXPIRED_EVENT, clearToken, getToken, setToken } from "../api/http";

const AuthContext = createContext(null);
const AUTH_STORAGE_KEY = "dulceshop_auth_user";

function readInitialUser() {
  try {
    // Sans jeton, l'utilisateur mémorisé n'est plus connecté.
    if (!getToken()) return null;

    return JSON.parse(window.localStorage.getItem(AUTH_STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readInitialUser);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [user]);

  // Le backend a refusé le jeton (expiré ou invalide) : on déconnecte.
  useEffect(() => {
    function handleExpired() {
      setUser(null);
    }

    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, []);

  // Resynchronise le rôle (ex. vendeur approuvé) et la demande de boutique.
  useEffect(() => {
    const token = getToken();

    if (!token) {
      return undefined;
    }

    let cancelled = false;

    refreshCurrentUser()
      .then((freshUser) => {
        // Ne pas écraser une connexion effectuée entre-temps (jeton différent).
        if (!cancelled && getToken() === token) {
          // Même session : on ne remplace que ce qui peut changer côté serveur
          // (rôle, demande de boutique), sans écraser une modification en cours.
          setUser((current) =>
            current
              ? {
                  ...current,
                  role: freshUser.role,
                  sellerStatus: freshUser.sellerStatus,
                  shopName: freshUser.shopName,
                }
              : freshUser,
          );
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  async function login(credentials) {
    setIsLoading(true);

    try {
      const authenticatedUser = await loginRequest(credentials);
      setUser(authenticatedUser);
      return authenticatedUser;
    } finally {
      setIsLoading(false);
    }
  }

  async function loginWithToken(token) {
    setIsLoading(true);

    try {
      setToken(token);
      const authenticatedUser = await refreshCurrentUser();
      setUser(authenticatedUser);
      return authenticatedUser;
    } catch (error) {
      clearToken();
      throw error;
    } finally {
      setIsLoading(false);
    }
  }

  async function register(formData) {
    setIsLoading(true);

    try {
      const registeredUser = await registerRequest(formData);
      setUser(registeredUser);
      return registeredUser;
    } finally {
      setIsLoading(false);
    }
  }

  function updateUser(changes) {
    setUser((current) => (current ? { ...current, ...changes } : current));
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  const value = useMemo(
    () => ({
      user,
      role: user?.role || "visiteur",
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      loginWithToken,
      register,
      updateUser,
      logout,
    }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth doit être utilisé dans AuthProvider.");
  }

  return context;
}
