import { useState } from "react";
import { changePasswordRequest, updateProfileRequest } from "../../api/authApi";
import { getErrorMessage } from "../../api/http";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

export default function ProfileSection() {
  const { user, updateUser } = useAuth();
  const { success, error } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone || ""
  });
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [isSaving, setIsSaving] = useState(false);

  async function handleProfileSubmit(event) {
    event.preventDefault();

    if (!form.firstName.trim() || !form.lastName.trim()) {
      error("Le prénom et le nom sont obligatoires.");
      return;
    }

    setIsSaving(true);

    try {
      updateUser(await updateProfileRequest(form));
      setIsEditing(false);
      success("Votre profil a été mis à jour.");
    } catch (requestError) {
      error(getErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    if (passwords.next.length < 8) {
      error("Le nouveau mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (passwords.next !== passwords.confirm) {
      error("La confirmation ne correspond pas au nouveau mot de passe.");
      return;
    }

    setIsSaving(true);

    try {
      await changePasswordRequest({
        currentPassword: passwords.current,
        newPassword: passwords.next
      });
      setPasswords({ current: "", next: "", confirm: "" });
      success("Votre mot de passe a été modifié.");
    } catch (requestError) {
      error(getErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <h2 className="editorial-title text-4xl">Informations personnelles</h2>

      {isEditing ? (
        <form onSubmit={handleProfileSubmit} className="mt-8 max-w-xl space-y-6 border-t border-black pt-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <input
              className="luxury-input"
              placeholder="Prénom"
              aria-label="Prénom"
              value={form.firstName}
              onChange={(event) => setForm({ ...form, firstName: event.target.value })}
            />
            <input
              className="luxury-input"
              placeholder="Nom"
              aria-label="Nom"
              value={form.lastName}
              onChange={(event) => setForm({ ...form, lastName: event.target.value })}
            />
          </div>
          <input
            className="luxury-input"
            placeholder="Téléphone"
            aria-label="Téléphone"
            value={form.phone}
            onChange={(event) => setForm({ ...form, phone: event.target.value })}
          />
          <div className="flex gap-3">
            <button type="submit" disabled={isSaving} className="luxury-button disabled:opacity-50">
              Enregistrer
            </button>
            <button
              type="button"
              className="luxury-button luxury-button--secondary"
              onClick={() => {
                setForm({ firstName: user.firstName, lastName: user.lastName, phone: user.phone || "" });
                setIsEditing(false);
              }}
            >
              Annuler
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="mt-8 grid gap-6 border-t border-black pt-6 sm:grid-cols-2">
            <p><span className="eyebrow mb-2 block">Prénom</span>{user.firstName}</p>
            <p><span className="eyebrow mb-2 block">Nom</span>{user.lastName}</p>
            <p><span className="eyebrow mb-2 block">Adresse e-mail</span>{user.email}</p>
            <p><span className="eyebrow mb-2 block">Téléphone</span>{user.phone || "Non renseigné"}</p>
          </div>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="luxury-button luxury-button--secondary mt-8"
          >
            Modifier mon profil
          </button>
        </>
      )}

      <h3 className="editorial-title mt-16 text-3xl">Changer mon mot de passe</h3>
      <form onSubmit={handlePasswordSubmit} className="mt-6 max-w-xl space-y-6 border-t border-black pt-6">
        <input
          type="password"
          autoComplete="current-password"
          className="luxury-input"
          placeholder="Mot de passe actuel"
          aria-label="Mot de passe actuel"
          value={passwords.current}
          onChange={(event) => setPasswords({ ...passwords, current: event.target.value })}
        />
        <input
          type="password"
          autoComplete="new-password"
          className="luxury-input"
          placeholder="Nouveau mot de passe (8 caractères minimum)"
          aria-label="Nouveau mot de passe"
          value={passwords.next}
          onChange={(event) => setPasswords({ ...passwords, next: event.target.value })}
        />
        <input
          type="password"
          autoComplete="new-password"
          className="luxury-input"
          placeholder="Confirmer le nouveau mot de passe"
          aria-label="Confirmer le nouveau mot de passe"
          value={passwords.confirm}
          onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })}
        />
        <button
          type="submit"
          disabled={isSaving || !passwords.current || !passwords.next}
          className="luxury-button disabled:opacity-50"
        >
          Modifier le mot de passe
        </button>
      </form>
    </div>
  );
}
