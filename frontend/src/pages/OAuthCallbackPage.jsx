import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function getRoleHome(role) {
  if (role === "vendeur") return "/vendeur";
  if (role === "admin") return "/admin";
  return "/compte";
}

export default function OAuthCallbackPage() {
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    const hash = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : "";
    const params = new URLSearchParams(hash);
    const token = params.get("token");

    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }

    if (!token) {
      navigate("/connexion?oauthError=Connexion%20OAuth%20impossible.", { replace: true });
      return;
    }

    loginWithToken(token)
      .then((user) => {
        navigate(getRoleHome(user.role), { replace: true });
      })
      .catch(() => {
        navigate("/connexion?oauthError=Connexion%20OAuth%20impossible.", { replace: true });
      });
  }, [loginWithToken, navigate]);

  return (
    <div className="mx-auto max-w-3xl px-5 py-32 text-center">
      <p className="text-sm text-[#6B6B6B]">Connexion en cours...</p>
    </div>
  );
}
