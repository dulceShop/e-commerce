import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  Volume2,
  VolumeX
} from "lucide-react";
import { Link } from "react-router-dom";
import { getCategories, getFeaturedProducts, getProducts } from "../api/productApi";
import { MEDIA } from "../config/brand";
import ProductCard from "../components/ui/ProductCard";
import ProductGridSkeleton from "../components/ui/ProductGridSkeleton";
import SectionReveal from "../components/ui/SectionReveal";
import { useToast } from "../context/ToastContext";

// Images locales de secours si une catégorie n'a aucun produit illustré.
const CATEGORY_FALLBACK_IMAGES = [
  "/media/lookbook/look-01.jpeg",
  "/media/lookbook/look-02.jpeg",
  "/media/lookbook/look-03.jpeg",
  "/media/lookbook/look-05.jpeg",
];

function PortraitVideoCard({ title, text, poster, video, to }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const element = videoRef.current;

    if (!element || window.matchMedia("(min-width: 768px)").matches) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.play().catch(() => {});
        } else {
          element.pause();
        }
      },
      { threshold: 0.55 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Link to={to} className="group relative block aspect-[3/4] overflow-hidden bg-[#F5F0E8]">
      <video
        className="h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={poster}
      >
        <source src={video} type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-black/20" />
      <div className="absolute right-6 bottom-6 left-6 text-white">
        <p className="eyebrow">DULCESHOP</p>
        <h2 className="editorial-title mt-3 text-5xl">{title}</h2>
        <p className="mt-3 max-w-sm text-sm leading-6">{text}</p>
        <span className="mt-6 inline-block border-b border-white pb-1 text-[0.6875rem] font-semibold tracking-[0.15em] uppercase">
          Découvrir
        </span>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryImages, setCategoryImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoUnavailable, setVideoUnavailable] = useState(false);
  const videoRef = useRef(null);
  const carouselRef = useRef(null);
  const { success, error } = useToast();

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      setIsVideoPlaying(false);
      videoRef.current?.pause();
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    getCategories()
      .then((list) => {
        if (cancelled) return null;

        setCategories(list);

        // Une image représentative par univers, sinon une image locale.
        return Promise.all(
          list.slice(0, 4).map(async (category, index) => {
            const fallback =
              CATEGORY_FALLBACK_IMAGES[index % CATEGORY_FALLBACK_IMAGES.length];

            try {
              const response = await getProducts({
                category: category.slug,
                pageSize: 1,
              });

              return response.items[0]?.image || fallback;
            } catch {
              return fallback;
            }
          }),
        );
      })
      .then((images) => {
        if (!cancelled && images) {
          setCategoryImages(images);
        }
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    getFeaturedProducts()
      .then(setFeaturedProducts)
      .catch(() => error("Impossible de charger les produits."))
      .finally(() => setIsLoading(false));
  }, [error]);

  function toggleVideoPlayback() {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    if (video.paused) {
      video.play().then(() => setIsVideoPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsVideoPlaying(false);
    }
  }

  function toggleMute() {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    video.muted = !video.muted;
    setIsMuted(video.muted);
  }

  function scrollCarousel(direction) {
    carouselRef.current?.scrollBy({
      left: direction * Math.min(carouselRef.current.clientWidth * 0.8, 500),
      behavior: "smooth"
    });
  }

  function handleNewsletter(event) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");

    if (!email) {
      error("Veuillez renseigner votre adresse e-mail.");
      return;
    }

    success("Bienvenue chez DulceShop.");
    event.currentTarget.reset();
  }

  return (
    <div>
      <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden bg-[#F5F0E8]">
        {!videoUnavailable && (
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={MEDIA.heroPoster}
            className="absolute inset-0 h-full w-full object-cover"
            onPlay={() => setIsVideoPlaying(true)}
            onPause={() => setIsVideoPlaying(false)}
            onError={() => setVideoUnavailable(true)}
          >
            <source src={MEDIA.heroVideo} type="video/mp4" />
          </video>
        )}

        {videoUnavailable && (
          <img
            src={MEDIA.heroPoster}
            alt="Collection DulceShop"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        <div className="absolute inset-0 bg-black/20" />

        <div className="relative mx-auto flex min-h-[calc(100vh-7rem)] max-w-[1600px] items-end px-5 pt-36 pb-16 text-white sm:px-10 lg:pb-24">
          <div className="max-w-3xl">
            <p className="eyebrow">Nouvelle collection</p>
            <h1 className="editorial-title mt-5 text-6xl leading-none sm:text-7xl lg:text-9xl">
              L&apos;Art du Voyage
            </h1>
            <p className="mt-6 max-w-md text-sm leading-7 sm:text-base">
              Une collection imaginée pour les horizons lointains et les instants
              qui demeurent.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/categorie/nouveautes" className="luxury-button luxury-button--secondary">
                Découvrir
              </Link>
              <Link to="/categorie/nouveautes" className="luxury-button luxury-button--secondary">
                Acheter
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute right-5 bottom-6 flex gap-2 text-white sm:right-10">
          <button
            type="button"
            aria-label={isVideoPlaying ? "Mettre la vidéo en pause" : "Lire la vidéo"}
            onClick={toggleVideoPlayback}
            className="grid h-10 w-10 place-items-center border border-white transition-colors hover:bg-white hover:text-black"
          >
            {isVideoPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>

          <button
            type="button"
            aria-label={isMuted ? "Activer le son" : "Couper le son"}
            onClick={toggleMute}
            className="grid h-10 w-10 place-items-center border border-white transition-colors hover:bg-white hover:text-black"
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>

        <a
          href="#incontournables"
          className="absolute bottom-6 left-5 flex items-center gap-2 text-[0.625rem] font-semibold tracking-[0.15em] uppercase text-white sm:left-10"
        >
          Défiler
          <ArrowDown size={15} />
        </a>
      </section>

      <SectionReveal id="incontournables" className="bg-[#F5F0E8] py-20 lg:py-28">
        <div className="mx-auto max-w-[1600px] px-5 sm:px-10">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="eyebrow">Sélection</p>
              <h2 className="editorial-title mt-3 text-5xl sm:text-6xl">Les Incontournables</h2>
            </div>

            <div className="hidden gap-2 md:flex">
              <button
                type="button"
                aria-label="Produits précédents"
                className="grid h-10 w-10 place-items-center border border-black transition-colors hover:bg-black hover:text-white"
                onClick={() => scrollCarousel(-1)}
              >
                <ArrowLeft size={17} />
              </button>
              <button
                type="button"
                aria-label="Produits suivants"
                className="grid h-10 w-10 place-items-center border border-black transition-colors hover:bg-black hover:text-white"
                onClick={() => scrollCarousel(1)}
              >
                <ArrowRight size={17} />
              </button>
            </div>
          </div>

          {isLoading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div
              ref={carouselRef}
              className="hide-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3"
            >
              {featuredProducts.map((product, index) => (
                <div key={product.id} className="w-[74vw] shrink-0 snap-start sm:w-[42vw] lg:w-[24%]">
                  <ProductCard product={product} priority={index < 2} />
                </div>
              ))}
            </div>
          )}
        </div>
      </SectionReveal>

      <SectionReveal className="mx-auto grid max-w-[1600px] gap-4 px-5 py-20 sm:px-10 lg:grid-cols-2 lg:py-28">
        <PortraitVideoCard
          title="Savoir-faire"
          text="Le temps, la matière et le geste composent notre langage."
          poster={MEDIA.savoirFairePoster}
          video={MEDIA.savoirFaireVideo}
          to="/la-maison"
        />
        <PortraitVideoCard
          title="Collection Femme"
          text="Des lignes libres, pensées pour accompagner chaque mouvement."
          poster={MEDIA.femmePoster}
          video={MEDIA.femmeVideo}
          to={categories[0] ? `/categorie/${categories[0].slug}` : "/categorie/nouveautes"}
        />
      </SectionReveal>

      <SectionReveal className="mx-auto max-w-[1600px] px-5 py-4 sm:px-10 lg:py-10">
        <div className="mb-8">
          <p className="eyebrow">Explorer</p>
          <h2 className="editorial-title mt-3 text-5xl sm:text-6xl">Nos univers</h2>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {categories.slice(0, 4).map(({ label, slug }, index) => {
            const image =
              categoryImages[index] ||
              featuredProducts.find((product) => product.categories[0] === slug)?.image ||
              CATEGORY_FALLBACK_IMAGES[index % CATEGORY_FALLBACK_IMAGES.length];

            return (
              <Link
                key={slug}
                to={`/categorie/${slug}`}
                className="group relative aspect-[3/4] overflow-hidden bg-[#F5F0E8]"
              >
                <img
                  src={image}
                  alt={label}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  onError={(event) => {
                    event.currentTarget.style.opacity = "0";
                  }}
                />
                <div className="absolute inset-0 bg-black/20" />
                <span className="absolute right-4 bottom-4 font-serif text-3xl text-white sm:text-4xl">
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </SectionReveal>

      <SectionReveal className="relative mt-20 min-h-[560px] overflow-hidden bg-[#F5F0E8]">
        <video
          muted
          loop
          playsInline
          autoPlay
          preload="none"
          poster={MEDIA.campaignPoster}
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src={MEDIA.campaignVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/30" />

        <div className="relative mx-auto flex min-h-[560px] max-w-[1600px] items-end px-5 py-16 text-white sm:px-10 lg:py-24">
          <div className="max-w-xl">
            <p className="eyebrow">Campagne 2026</p>
            <h2 className="editorial-title mt-4 text-6xl leading-none sm:text-7xl">
              Le voyage commence ici
            </h2>
            <Link to="/categorie/nouveautes" className="luxury-button luxury-button--secondary mt-8">
              Voir le film
            </Link>
          </div>
        </div>
      </SectionReveal>

      <SectionReveal className="bg-[#F5F0E8] py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1600px] gap-10 px-5 sm:px-10 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="eyebrow">Partenaires</p>
            <h2 className="editorial-title mt-4 text-5xl sm:text-6xl">
              Vendez sur
              <br />
              DulceShop
            </h2>
          </div>
          <div className="lg:pb-2">
            <p className="max-w-md text-sm leading-7 text-[#6B6B6B]">
              Rejoignez une sélection d&apos;ateliers et de créateurs indépendants
              partageant notre exigence de qualité.
            </p>
            <Link to="/inscription?role=vendeur" className="luxury-button mt-7">
              Devenir vendeur
            </Link>
          </div>
        </div>
      </SectionReveal>

      <SectionReveal className="mx-auto grid max-w-[1600px] gap-10 px-5 py-20 sm:px-10 lg:grid-cols-3 lg:py-28">
        {[
          ["Livraison offerte", "Livraison standard offerte en France métropolitaine."],
          ["Retours simplifiés", "Vous disposez de 30 jours pour changer d’avis."],
          ["Service client", "Nos conseillers vous accompagnent du lundi au samedi."]
        ].map(([title, text], index) => (
          <div key={title} className="border-t border-black pt-5">
            <span className="text-xs text-[#6B6B6B]">0{index + 1}</span>
            <h3 className="editorial-title mt-5 text-3xl">{title}</h3>
            <p className="mt-4 text-sm leading-7 text-[#6B6B6B]">{text}</p>
          </div>
        ))}
      </SectionReveal>

      <SectionReveal className="border-y border-black bg-white px-5 py-20 sm:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Newsletter</p>
          <h2 className="editorial-title mt-4 text-5xl">L&apos;actualité de la Maison</h2>
          <p className="mt-4 text-sm leading-7 text-[#6B6B6B]">
            Recevez nos dernières créations et nos invitations privées.
          </p>

          <form onSubmit={handleNewsletter} className="mx-auto mt-8 flex max-w-lg border-b border-black">
            <label htmlFor="home-newsletter" className="sr-only">
              Votre adresse e-mail
            </label>
            <input
              id="home-newsletter"
              name="email"
              type="email"
              required
              placeholder="Votre adresse e-mail"
              className="min-w-0 flex-1 py-3 outline-none"
            />
            <button type="submit" className="px-3 text-[0.6875rem] font-semibold tracking-[0.15em] uppercase">
              S&apos;inscrire
            </button>
          </form>
        </div>
      </SectionReveal>
    </div>
  );
}