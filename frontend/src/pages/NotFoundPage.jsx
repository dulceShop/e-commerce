import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-5 text-center">
      <p className="editorial-title text-9xl">404</p>
      <h1 className="editorial-title mt-4 text-5xl">Cette page s&apos;est égarée.</h1>
      <p className="mt-5 text-sm leading-7 text-[#6B6B6B]">
        Le chemin que vous recherchez n&apos;existe pas ou n&apos;est plus disponible.
      </p>
      <Link to="/" className="luxury-button mt-8">
        Retour à la Maison
      </Link>
    </div>
  );
}