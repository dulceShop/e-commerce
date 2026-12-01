export default function LegalPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-10 lg:py-20">
      <p className="eyebrow">Informations</p>
      <h1 className="editorial-title mt-4 text-6xl">Mentions légales</h1>

      <div className="mt-12 space-y-10 text-sm leading-8 text-[#6B6B6B]">
        <section>
          <h2 className="editorial-title text-3xl text-black">Éditeur</h2>
          <p className="mt-3">
            DulceShop est un projet académique de plateforme e-commerce de mode et
            d&apos;accessoires. Aucun paiement réel ni aucune vente réelle ne sont effectués.
          </p>
        </section>

        <section>
          <h2 className="editorial-title text-3xl text-black">Données personnelles</h2>
          <p className="mt-3">
            Cette démonstration conserve les données dans le navigateur via localStorage.
            Elles ne sont pas transmises à un serveur tiers.
          </p>
        </section>

        <section>
          <h2 className="editorial-title text-3xl text-black">Conditions d&apos;utilisation</h2>
          <p className="mt-3">
            Le contenu, les interfaces et les données produits sont des éléments de démonstration.
            Les médias ajoutés doivent être libres de droits.
          </p>
        </section>
      </div>
    </div>
  );
}