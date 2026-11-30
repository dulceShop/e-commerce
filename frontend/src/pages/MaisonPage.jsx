import SectionReveal from "../components/ui/SectionReveal";

export default function MaisonPage() {
  return (
    <div>
      <section className="bg-[#F5F0E8] px-5 py-24 sm:px-10 lg:py-36">
        <div className="mx-auto max-w-5xl">
          <p className="eyebrow">La Maison</p>
          <h1 className="editorial-title mt-5 max-w-4xl text-6xl leading-none sm:text-8xl">
            Le temps révèle ce qui compte.
          </h1>
        </div>
      </section>

      <SectionReveal className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-10 lg:grid-cols-2 lg:py-28">
        <div className="aspect-[4/5] bg-[#F5F0E8]">
          <img src="/media/savoir-faire-poster.jpg" alt="Atelier MAISON ÉLARA" className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.opacity = "0"; }} />
        </div>
        <div className="flex flex-col justify-center">
          <p className="eyebrow">Depuis 2026</p>
          <h2 className="editorial-title mt-4 text-5xl">Une vision du voyage</h2>
          <p className="mt-6 text-sm leading-8 text-[#6B6B6B]">
            MAISON ÉLARA imagine des objets et des silhouettes pour celles et ceux qui
            considèrent le voyage comme un art de vivre. Chaque création privilégie
            la justesse des proportions, la noblesse des matières et la pérennité.
          </p>
        </div>
      </SectionReveal>

      <SectionReveal className="bg-black px-5 py-20 text-white sm:px-10 lg:py-28">
        <div className="mx-auto max-w-4xl text-center">
          <p className="eyebrow text-neutral-400">Savoir-faire</p>
          <h2 className="editorial-title mt-5 text-6xl">La matière avant tout</h2>
          <p className="mt-7 text-sm leading-8 text-neutral-300">
            Du premier croquis à la dernière finition, nos pièces sont pensées pour
            traverser les saisons et accompagner des histoires singulières.
          </p>
        </div>
      </SectionReveal>
    </div>
  );
}