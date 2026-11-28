import { useState } from "react";
import { Link } from "react-router-dom";
import AuthSplitLayout from "../components/ui/AuthSplitLayout";
import { requestPasswordReset } from "../api/authApi";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      const result = await requestPasswordReset(email);
      setMessage(result.message);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <AuthSplitLayout title="Mot de passe oublié" quote="Chaque nouveau départ commence par un geste simple.">
      <p className="mt-5 text-sm leading-7 text-[#6B6B6B]">
        Indiquez votre adresse e-mail. Nous vous enverrons les instructions nécessaires.
      </p>

      {message ? (
        <div className="mt-8 border border-black p-5 text-sm leading-7">{message}</div>
      ) : (
        <form className="mt-8" onSubmit={handleSubmit}>
          <label htmlFor="reset-email" className="eyebrow">Adresse e-mail</label>
          <input id="reset-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="luxury-input mt-2" />
          {error && <p className="mt-2 text-xs text-[#B3261E]">{error}</p>}
          <button type="submit" className="luxury-button mt-8 w-full">Envoyer les instructions</button>
        </form>
      )}

      <Link to="/connexion" className="mt-8 inline-block text-sm underline">
        Retour à la connexion
      </Link>
    </AuthSplitLayout>
  );
}