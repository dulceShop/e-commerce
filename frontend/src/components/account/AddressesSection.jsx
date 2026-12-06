import { useEffect, useState } from "react";
import {
  addAddress,
  deleteAddress,
  getMyAddresses,
  setPrimaryAddress,
  updateAddress
} from "../../api/addressApi";
import { getErrorMessage } from "../../api/http";
import { useToast } from "../../context/ToastContext";

const emptyForm = { street: "", postalCode: "", city: "", country: "Maroc" };

export default function AddressesSection() {
  const { success, error } = useToast();
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState(null); // null = fermé, "new" = ajout
  const [form, setForm] = useState(emptyForm);

  async function loadAddresses() {
    setAddresses(await getMyAddresses());
  }

  useEffect(() => {
    getMyAddresses()
      .then(setAddresses)
      .catch((requestError) => error(getErrorMessage(requestError)))
      .finally(() => setIsLoading(false));
  }, [error]);

  function openForm(address) {
    setEditingId(address ? address.id : "new");
    setForm(
      address
        ? {
            street: address.street,
            postalCode: address.postalCode,
            city: address.city,
            country: address.country
          }
        : emptyForm
    );
  }

  async function run(action, successMessage) {
    try {
      await action();
      await loadAddresses();
      success(successMessage);
    } catch (requestError) {
      error(getErrorMessage(requestError));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.street.trim() || !form.postalCode.trim() || !form.city.trim() || !form.country.trim()) {
      error("Veuillez remplir tous les champs de l'adresse.");
      return;
    }

    const isNew = editingId === "new";

    await run(
      () => (isNew ? addAddress(form) : updateAddress(editingId, form)),
      isNew ? "Adresse ajoutée." : "Adresse modifiée."
    );
    setEditingId(null);
  }

  return (
    <div>
      <h2 className="editorial-title text-4xl">Mes adresses</h2>

      <div className="mt-8 border-t border-black">
        {isLoading ? (
          <p className="border-b border-black py-8 text-sm text-[#6B6B6B]">Chargement…</p>
        ) : addresses.length === 0 ? (
          <p className="border-b border-black py-8 text-sm text-[#6B6B6B]">
            Aucune adresse enregistrée pour le moment.
          </p>
        ) : (
          addresses.map((address) => (
            <article
              key={address.id}
              className="flex flex-col gap-4 border-b border-black py-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="text-sm leading-7">
                <p className="font-semibold">
                  {address.street}
                  {address.primary && (
                    <span className="ml-3 border border-black px-2 py-1 text-[0.625rem] tracking-[0.1em] uppercase">
                      Principale
                    </span>
                  )}
                </p>
                <p>{address.postalCode} {address.city}, {address.country}</p>
              </div>
              <div className="flex flex-wrap gap-4 text-[0.625rem] font-semibold tracking-[0.12em] uppercase">
                {!address.primary && (
                  <button
                    type="button"
                    className="underline"
                    onClick={() => run(() => setPrimaryAddress(address.id), "Adresse principale mise à jour.")}
                  >
                    Définir comme principale
                  </button>
                )}
                <button type="button" className="underline" onClick={() => openForm(address)}>
                  Modifier
                </button>
                <button
                  type="button"
                  className="text-[#6B6B6B] underline hover:text-[#B3261E]"
                  onClick={() => run(() => deleteAddress(address.id), "Adresse supprimée.")}
                >
                  Supprimer
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {editingId === null ? (
        <button type="button" onClick={() => openForm(null)} className="luxury-button luxury-button--secondary mt-6">
          Ajouter une adresse
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 max-w-xl space-y-6">
          <h3 className="editorial-title text-3xl">
            {editingId === "new" ? "Nouvelle adresse" : "Modifier l'adresse"}
          </h3>
          <input
            className="luxury-input"
            placeholder="Adresse"
            aria-label="Adresse"
            value={form.street}
            onChange={(event) => setForm({ ...form, street: event.target.value })}
          />
          <div className="grid gap-6 sm:grid-cols-2">
            <input
              className="luxury-input"
              placeholder="Code postal"
              aria-label="Code postal"
              value={form.postalCode}
              onChange={(event) => setForm({ ...form, postalCode: event.target.value })}
            />
            <input
              className="luxury-input"
              placeholder="Ville"
              aria-label="Ville"
              value={form.city}
              onChange={(event) => setForm({ ...form, city: event.target.value })}
            />
          </div>
          <input
            className="luxury-input"
            placeholder="Pays"
            aria-label="Pays"
            value={form.country}
            onChange={(event) => setForm({ ...form, country: event.target.value })}
          />
          <div className="flex gap-3">
            <button type="submit" className="luxury-button">Enregistrer</button>
            <button type="button" className="luxury-button luxury-button--secondary" onClick={() => setEditingId(null)}>
              Annuler
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
