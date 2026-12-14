import { useMemo, useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import AuthSplitLayout from "../components/ui/AuthSplitLayout";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  role: "client",
  civilite: "Mme",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  shopName: "",
  city: "",
  shopDescription: "",
  acceptTerms: false,
  newsletter: false
};

function validatePassword(password) {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();
  const [form, setForm] = useState({
    ...initialForm,
    role: searchParams.get("role") === "vendeur" ? "vendeur" : "client"
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const passwordStrength = useMemo(() => {
    let score = 0;
    if (form.password.length >= 8) score += 1;
    if (/[A-Z]/.test(form.password)) score += 1;
    if (/\d/.test(form.password)) score += 1;
    if (/[^A-Za-z0-9]/.test(form.password)) score += 1;
    return score;
  }, [form.password]);

  function updateField(field, value) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
  }

  function validate() {
    const nextErrors = {};

    if (!form.firstName.trim()) nextErrors.firstName = "Le prénom est obligatoire.";
    if (!form.lastName.trim()) nextErrors.lastName = "Le nom est obligatoire.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = "Adresse e-mail invalide.";
    if (!form.phone.trim()) nextErrors.phone = "Le téléphone est obligatoire.";

    if (!validatePassword(form.password)) {
      nextErrors.password = "8 caractères minimum, avec majuscule, chiffre et symbole.";
    }

    if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Les mots de passe ne correspondent pas.";
    }

    if (!form.acceptTerms) {
      nextErrors.acceptTerms = "Vous devez accepter les conditions.";
    }

    if (form.role === "vendeur") {
      if (!form.shopName.trim()) nextErrors.shopName = "Le nom de la boutique est obligatoire.";
      if (!form.city.trim()) nextErrors.city = "La ville est obligatoire.";
      if (!form.shopDescription.trim()) nextErrors.shopDescription = "La description est obligatoire.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    if (!validate()) return;

    try {
      const user = await register(form);
      // Revient sur la page demandée (ex. commande) avec son contexte, sinon espace habituel.
      const redirect = location.state?.redirectTo;
      navigate(redirect || (user.role === "vendeur" ? "/vendeur" : "/compte"), {
        replace: true,
        state: location.state?.redirectState,
      });
    } catch (requestError) {
      setServerError(requestError.message);
    }
  }

  const strengthLabel = ["Très faible", "Faible", "Moyen", "Bon", "Fort"][passwordStrength];
  const strengthClass = ["bg-[#B3261E]", "bg-[#B3261E]", "bg-[#8B6B3E]", "bg-[#8B6B3E]", "bg-black"][passwordStrength];

  return (
    <AuthSplitLayout
      title="Créer un compte"
      quote="Chaque histoire commence par une destination."
    >
      <div className="mt-8 flex border-b border-black">
        {[
          ["client", "Client"],
          ["vendeur", "Vendeur"]
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => updateField("role", value)}
            className={`flex-1 py-4 text-[0.6875rem] font-semibold tracking-[0.15em] uppercase ${
              form.role === value ? "border-b-2 border-black" : "text-[#6B6B6B]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {form.role === "vendeur" && (
        <div className="mt-6 border border-[#8B6B3E] bg-[#F5F0E8] p-4 text-sm leading-6">
          Votre inscription crée d&apos;abord un compte client. Notre équipe valide
          ensuite votre boutique : l&apos;accès vendeur est activé après approbation.
        </div>
      )}

      {serverError && (
        <div className="mt-6 border border-[#B3261E] p-4 text-sm text-[#B3261E]">
          {serverError}
        </div>
      )}

      <form className="mt-8 space-y-6" onSubmit={handleSubmit} noValidate>
        <div>
          <p className="eyebrow mb-3">Civilité</p>
          <div className="flex gap-5 text-sm">
            {["Mme", "M."].map((value) => (
              <label key={value} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="civilite"
                  checked={form.civilite === value}
                  onChange={() => updateField("civilite", value)}
                />
                {value}
              </label>
            ))}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="register-first-name" className="eyebrow">Prénom</label>
            <input id="register-first-name" value={form.firstName} onChange={(event) => updateField("firstName", event.target.value)} className="luxury-input mt-2" />
            {errors.firstName && <p className="mt-2 text-xs text-[#B3261E]">{errors.firstName}</p>}
          </div>
          <div>
            <label htmlFor="register-last-name" className="eyebrow">Nom</label>
            <input id="register-last-name" value={form.lastName} onChange={(event) => updateField("lastName", event.target.value)} className="luxury-input mt-2" />
            {errors.lastName && <p className="mt-2 text-xs text-[#B3261E]">{errors.lastName}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="register-email" className="eyebrow">Adresse e-mail</label>
          <input id="register-email" type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} className="luxury-input mt-2" />
          {errors.email && <p className="mt-2 text-xs text-[#B3261E]">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="register-phone" className="eyebrow">Téléphone</label>
          <input id="register-phone" type="tel" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} className="luxury-input mt-2" />
          {errors.phone && <p className="mt-2 text-xs text-[#B3261E]">{errors.phone}</p>}
        </div>

        {form.role === "vendeur" && (
          <>
            <div>
              <label htmlFor="shop-name" className="eyebrow">Nom de la boutique</label>
              <input id="shop-name" value={form.shopName} onChange={(event) => updateField("shopName", event.target.value)} className="luxury-input mt-2" />
              {errors.shopName && <p className="mt-2 text-xs text-[#B3261E]">{errors.shopName}</p>}
            </div>
            <div>
              <label htmlFor="shop-city" className="eyebrow">Ville</label>
              <input id="shop-city" value={form.city} onChange={(event) => updateField("city", event.target.value)} className="luxury-input mt-2" />
              {errors.city && <p className="mt-2 text-xs text-[#B3261E]">{errors.city}</p>}
            </div>
            <div>
              <label htmlFor="shop-description" className="eyebrow">Description courte</label>
              <textarea id="shop-description" rows="3" value={form.shopDescription} onChange={(event) => updateField("shopDescription", event.target.value)} className="luxury-input mt-2 resize-none" />
              {errors.shopDescription && <p className="mt-2 text-xs text-[#B3261E]">{errors.shopDescription}</p>}
            </div>
          </>
        )}

        <div>
          <label htmlFor="register-password" className="eyebrow">Mot de passe</label>
          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              className="luxury-input mt-2 pr-10"
            />
            <button type="button" className="absolute right-0 bottom-3" onClick={() => setShowPassword((value) => !value)}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div className="mt-3 flex gap-1">
            {[1, 2, 3, 4].map((level) => (
              <span key={level} className={`h-1 flex-1 ${passwordStrength >= level ? strengthClass : "bg-neutral-200"}`} />
            ))}
          </div>
          <p className="mt-2 text-xs text-[#6B6B6B]">Sécurité : {strengthLabel}</p>
          {errors.password && <p className="mt-2 text-xs text-[#B3261E]">{errors.password}</p>}
        </div>

        <div>
          <label htmlFor="register-confirm-password" className="eyebrow">Confirmation du mot de passe</label>
          <input id="register-confirm-password" type="password" value={form.confirmPassword} onChange={(event) => updateField("confirmPassword", event.target.value)} className="luxury-input mt-2" />
          {errors.confirmPassword && <p className="mt-2 text-xs text-[#B3261E]">{errors.confirmPassword}</p>}
        </div>

        <label className="flex items-start gap-3 text-sm leading-6">
          <input type="checkbox" checked={form.acceptTerms} onChange={(event) => updateField("acceptTerms", event.target.checked)} className="mt-1" />
          <span>J&apos;accepte les conditions générales et la politique de confidentialité.</span>
        </label>
        {errors.acceptTerms && <p className="text-xs text-[#B3261E]">{errors.acceptTerms}</p>}

        <label className="flex items-start gap-3 text-sm leading-6">
          <input type="checkbox" checked={form.newsletter} onChange={(event) => updateField("newsletter", event.target.checked)} className="mt-1" />
          <span>Je souhaite recevoir les actualités de la Maison.</span>
        </label>

        <button type="submit" disabled={isLoading} className="luxury-button w-full disabled:opacity-50">
          {isLoading ? (
            <LoaderCircle className="animate-spin" size={17} />
          ) : form.role === "vendeur" ? (
            "Envoyer ma demande de boutique"
          ) : (
            "Créer mon compte"
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-[#6B6B6B]">
        Déjà client ?{" "}
        <Link to="/connexion" state={location.state} className="text-black underline">Se connecter</Link>
      </p>
    </AuthSplitLayout>
  );
}