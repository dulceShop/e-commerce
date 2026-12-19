import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { setToken } from "../api/http";

export default function OAuthCallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const hash = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : "";
    const params = new URLSearchParams(hash);
    const token = params.get("token");

    if (token) {
      setToken(token);
      navigate("/compte", { replace: true });
      return;
    }

    navigate("/connexion?oauthError=Connexion%20OAuth%20impossible.", { replace: true });
  }, [navigate]);

  return (
    <div className="mx-auto max-w-3xl px-5 py-32 text-center">
      <p className="text-sm text-[#6B6B6B]">Connexion en cours...</p>
    </div>
  );
}
