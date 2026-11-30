import { useState } from "react";
import Accordion from "../components/ui/Accordion";
import { useToast } from "../context/ToastContext";

export default function ServiceClientPage() {
  const { success } = useToast();
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  function handleSubmit(event) {
    event.preventDefault();
    success("Votre message a bien été envoyé à notre service client.");
    setForm({ name: "", email: "", message: "" });
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-10 lg:py-20">
      <p className="eyebrow">Service client</p>
      <h1 className="editorial-title mt-4 text-6xl">Comment pouvons-nous vous aider ?</h1>

      <div className="mt-14 grid gap-16 lg:grid-cols-2">
        <section>
          <h2 className="editorial-title text-4xl">Questions fréquentes</h2>
          <div className="mt-6">
            <Accordion
              items={[
                { title: "Quels sont les délais de livraison ?", content: "La livraison standard est offerte en France métropolitaine et prend généralement 3 à 5 jours ouvrés." },
                { title: "Comment retourner un article ?", content: "Vous disposez de 30 jours à compter de la réception. Les retours sont gratuits depuis la France métropolitaine." },
                { title: "Puis-je modifier ma commande ?", content: "Contactez notre service client rapidement. Nous ferons notre possible avant la préparation de la commande." },
                { title: "Comment entretenir ma pièce ?", content: "Chaque produit est accompagné de conseils d'entretien. Évitez l'humidité, la chaleur directe et les produits abrasifs." }
              ]}
            />
          </div>
        </section>

        <section>
          <h2 className="editorial-title text-4xl">Nous écrire</h2>
          <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
            <input placeholder="Votre nom" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="luxury-input" required />
            <input type="email" placeholder="Votre adresse e-mail" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="luxury-input" required />
            <textarea rows="5" placeholder="Votre message" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} className="luxury-input resize-none" required />
            <button type="submit" className="luxury-button">Envoyer mon message</button>
          </form>
        </section>
      </div>
    </div>
  );
}