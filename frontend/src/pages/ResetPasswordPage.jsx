import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AuthSplitLayout from "../components/ui/AuthSplitLayout";
import { resetPasswordRequest } from "../api/authApi";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!token) {
      setError("Lien de réinitialisation invalide. Veuillez refaire une demande.");
      return;
    }

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await resetPasswordRequest({ token, newPassword: password });
      setMessage(result.message);
    } catch (requestError) {
      setError(requestError.message || "Impossible de réinitialiser le mot de passe.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthSplitLayout title="Nouveau mot de passe" quote="Un nouveau départ, en toute simplicité.">
      <p className="mt-5 text-sm leading-7 text-[#6B6B6B]">
        Choisissez un nouveau mot de passe pour votre compte.
      </p>

      {message ? (
        <div className="mt-8 border border-black p-5 text-sm leading-7">{message}</div>
      ) : (
        <form className="mt-8" onSubmit={handleSubmit}>
          <label htmlFor="reset-password" className="eyebrow">Nouveau mot de passe</label>
          <input
            id="reset-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="luxury-input mt-2"
            autoComplete="new-password"
          />

          <label htmlFor="reset-password-confirm" className="eyebrow mt-5 block">Confirmer le mot de passe</label>
          <input
            id="reset-password-confirm"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="luxury-input mt-2"
            autoComplete="new-password"
          />

          {error && <p className="mt-3 text-xs text-[#B3261E]">{error}</p>}
          <button type="submit" className="luxury-button mt-8 w-full" disabled={isSubmitting}>
            {isSubmitting ? "Enregistrement..." : "Réinitialiser le mot de passe"}
          </button>
        </form>
      )}

      <Link to="/connexion" className="mt-8 inline-block text-sm underline">
        Retour à la connexion
      </Link>
    </AuthSplitLayout>
  );
}
