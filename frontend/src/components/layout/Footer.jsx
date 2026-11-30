import { ArrowRight, Camera, CirclePlay, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { BRAND } from "../../config/brand";

const columns = [
  {
    title: "Service client",
    links: [
      ["Nous contacter", "/service-client"],
      ["Livraison et retours", "/service-client"],
      ["Suivre ma commande", "/compte"],
      ["Prendre rendez-vous", "/service-client"]
    ]
  },
  {
    title: "La Maison",
    links: [
      ["Notre histoire", "/la-maison"],
      ["Savoir-faire", "/la-maison"],
      ["Carrières", "/la-maison"],
      ["Devenir vendeur", "/inscription?role=vendeur"]
    ]
  },
  {
    title: "Informations légales",
    links: [
      ["Mentions légales", "/mentions-legales"],
      ["Politique de confidentialité", "/mentions-legales"],
      ["Conditions générales", "/mentions-legales"]
    ]
  }
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  function handleNewsletter(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = new FormData(form).get("email");

    if (email) {
      window.alert("Merci. Votre inscription à la newsletter est confirmée.");
      form.reset();
    }
  }

  return (
    <footer className="bg-black px-5 pt-16 pb-8 text-white sm:px-10">
      <div className="mx-auto max-w-[1600px]">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_3fr]">
          <div>
            <p className="font-serif text-3xl font-light">{BRAND.name}</p>
            <p className="mt-5 max-w-xs text-sm leading-7 text-neutral-300">
              Recevez nos actualités, nos invitations et nos éditions confidentielles.
            </p>

            <form onSubmit={handleNewsletter} className="mt-7 flex border-b border-white">
              <label htmlFor="footer-newsletter" className="sr-only">
                Votre adresse e-mail
              </label>
              <input
                id="footer-newsletter"
                name="email"
                type="email"
                required
                placeholder="Votre adresse e-mail"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-neutral-400"
              />
              <button type="submit" aria-label="S'inscrire à la newsletter" className="px-2">
                <ArrowRight size={19} />
              </button>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="mb-5 text-[0.625rem] font-semibold tracking-[0.15em] uppercase text-neutral-400">
                  {column.title}
                </p>
                <ul className="space-y-3">
                  {column.links.map(([label, path]) => (
                    <li key={label}>
                      <Link className="text-sm text-neutral-200 hover:text-white" to={path}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-neutral-700 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <a href="https://www.instagram.com" aria-label="Instagram" target="_blank" rel="noreferrer">
             <Camera size={18} />
            </a>
            <a href="https://www.facebook.com" aria-label="Facebook" target="_blank" rel="noreferrer">
              <MessageCircle size={18} />
            </a>
            <a href="https://www.youtube.com" aria-label="YouTube" target="_blank" rel="noreferrer">
              <CirclePlay size={18} />
            </a>
          </div>

          <p className="text-xs text-neutral-400">{BRAND.locale}</p>

          <p className="text-[0.625rem] tracking-[0.12em] text-neutral-400 uppercase">
            © {currentYear} {BRAND.name}. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}