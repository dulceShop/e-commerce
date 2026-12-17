import { useState } from "react";
import { Eye, EyeOff, GitBranch, LoaderCircle } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { API_URL } from "../api/http";
import AuthSplitLayout from "../components/ui/AuthSplitLayout";
import { useAuth } from "../context/AuthContext";

function getRoleHome(role) {
  if (role === "vendeur") return "/vendeur";
  if (role === "admin") return "/admin";
  return "/compte";
}

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    remember: false
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const oauthError = searchParams.get("oauthError");

  function validate() {
    const nextErrors = {};

    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      nextErrors.email = "Veuillez renseigner une adresse e-mail valide.";
    }

    if (!form.password) {
      nextErrors.password = "Veuillez renseigner votre mot de passe.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    if (!validate()) {
      return;
    }

    try {
      const user = await login(form);
      // Revient sur la page demandée (ex. commande) avec son contexte, sinon espace habituel.
      const redirect = location.state?.redirectTo || searchParams.get("redirect");
      navigate(redirect || getRoleHome(user.role), {
        replace: true,
        state: location.state?.redirectState,
      });
    } catch (requestError) {
      setServerError(requestError.message);
    }
  }

  return (
    <AuthSplitLayout
      title="Connexion"
      quote="Le voyage le plus précieux est celui qui vous ressemble."
    >
      <p className="mt-5 text-sm leading-7 text-[#6B6B6B]">
        Retrouvez vos commandes, vos favoris et l&apos;univers de la Maison.
      </p>

      {(serverError || oauthError) && (
        <div className="mt-7 border border-[#B3261E] p-4 text-sm text-[#B3261E]">
          {serverError || oauthError}
        </div>
      )}

      <form className="mt-8 space-y-7" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="login-email" className="text-[0.6875rem] font-semibold tracking-[0.15em] uppercase">
            Adresse e-mail
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            className="luxury-input mt-2"
          />
          {errors.email && <p className="mt-2 text-xs text-[#B3261E]">{errors.email}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="text-[0.6875rem] font-semibold tracking-[0.15em] uppercase">
              Mot de passe
            </label>
            <Link to="/mot-de-passe-oublie" className="text-xs underline">
              Mot de passe oublié ?
            </Link>
          </div>

          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              className="luxury-input mt-2 pr-10"
            />
            <button
              type="button"
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-0 bottom-3"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="mt-2 text-xs text-[#B3261E]">{errors.password}</p>}
        </div>

        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={form.remember}
            onChange={(event) => setForm({ ...form, remember: event.target.checked })}
          />
          Se souvenir de moi
        </label>

        <button type="submit" disabled={isLoading} className="luxury-button w-full disabled:opacity-50">
          {isLoading ? <LoaderCircle className="animate-spin" size={17} /> : "Se connecter"}
        </button>
      </form>

      <div className="my-8 flex items-center gap-4 text-xs text-[#6B6B6B]">
        <span className="h-px flex-1 bg-neutral-300" />
        ou
        <span className="h-px flex-1 bg-neutral-300" />
      </div>

      <div className="grid gap-3">
        <button
          type="button"
          className="luxury-button luxury-button--secondary w-full"
          onClick={() => { window.location.href = `${API_URL}/oauth2/authorization/google`; }}
        >
          Continuer avec Google
        </button>
        <button
          type="button"
          className="luxury-button luxury-button--secondary w-full"
          onClick={() => { window.location.href = `${API_URL}/oauth2/authorization/github`; }}
        >
          <GitBranch size={17} className="mr-2" />
          Continuer avec GitHub
        </button>
      </div>

      <p className="mt-8 text-center text-sm text-[#6B6B6B]">
        Nouveau chez DulceShop ?{" "}
        <Link to="/inscription" state={location.state} className="text-black underline">
          Créer un compte
        </Link>
      </p>
    </AuthSplitLayout>
  );
}