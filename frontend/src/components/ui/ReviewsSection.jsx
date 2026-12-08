import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { Link } from "react-router-dom";
import { averageRating, createReview, getProductReviews } from "../../api/reviewApi";
import { getErrorMessage } from "../../api/http";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { formatDate } from "../../utils/format";

function Stars({ value, size = 16 }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((index) => (
        <Star
          key={index}
          size={size}
          fill={index <= Math.round(value) ? "currentColor" : "none"}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}

export default function ReviewsSection({ productId }) {
  const { user } = useAuth();
  const { success, error } = useToast();
  const [reviews, setReviews] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [hasSent, setHasSent] = useState(false);

  useEffect(() => {
    setIsLoading(true);

    getProductReviews(productId)
      .then((response) => {
        setReviews(response.items);
        setTotal(response.total);
      })
      .catch(() => {
        setReviews([]);
        setTotal(0);
      })
      .finally(() => setIsLoading(false));
  }, [productId]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (rating < 1) {
      error("Choisissez une note de 1 à 5 étoiles.");
      return;
    }

    if (!comment.trim()) {
      error("Écrivez un commentaire.");
      return;
    }

    setIsSending(true);

    try {
      await createReview(productId, { rating, comment });
      setHasSent(true);
      success("Merci ! Votre avis sera publié après validation.");
    } catch (requestError) {
      error(getErrorMessage(requestError, "Impossible d'envoyer votre avis."));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section className="mt-24 border-t border-black pt-12" aria-labelledby="reviews-title">
      <p className="eyebrow">Avis clients</p>
      <h2 id="reviews-title" className="editorial-title mt-3 text-5xl">
        {total > 0 ? `${total} avis` : "Aucun avis pour le moment"}
      </h2>

      {total > 0 && reviews.length === total && (
        <p className="mt-4 flex items-center gap-3 text-sm">
          <Stars value={averageRating(reviews)} />
          {averageRating(reviews).toFixed(1)} / 5
        </p>
      )}

      <div className="mt-8 border-t border-black">
        {isLoading ? (
          <p className="border-b border-black py-8 text-sm text-[#6B6B6B]">Chargement…</p>
        ) : (
          reviews.map((review) => (
            <article key={review.id} className="border-b border-black py-6">
              <div className="flex flex-wrap items-center gap-4">
                <Stars value={review.rating} />
                <span className="text-sm font-semibold">{review.author}</span>
                <span className="text-xs text-[#6B6B6B]">{formatDate(review.date)}</span>
              </div>
              <p className="mt-3 max-w-3xl text-sm leading-7">{review.comment}</p>
            </article>
          ))
        )}
      </div>

      <div className="mt-10 max-w-xl">
        {user?.role === "client" ? (
          hasSent ? (
            <p className="text-sm">Merci ! Votre avis sera publié après validation.</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <h3 className="editorial-title text-3xl">Donner mon avis</h3>
              <div className="flex gap-2" role="radiogroup" aria-label="Note">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} étoile${value > 1 ? "s" : ""}`}
                    onClick={() => setRating(value)}
                  >
                    <Star size={26} fill={value <= rating ? "currentColor" : "none"} strokeWidth={1.5} />
                  </button>
                ))}
              </div>
              <textarea
                className="luxury-input min-h-28"
                placeholder="Votre commentaire"
                aria-label="Votre commentaire"
                maxLength={1000}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
              <button type="submit" disabled={isSending} className="luxury-button disabled:opacity-50">
                Publier mon avis
              </button>
            </form>
          )
        ) : user ? null : (
          <p className="text-sm text-[#6B6B6B]">
            <Link to="/connexion" className="underline">Connectez-vous</Link> pour donner votre avis.
          </p>
        )}
      </div>
    </section>
  );
}
