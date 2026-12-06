import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loginRequest, registerRequest } from "../api/authApi";
import { AUTH_EXPIRED_EVENT, clearToken, getToken } from "../api/http";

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
