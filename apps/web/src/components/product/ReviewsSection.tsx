"use client";

import { useState, FormEvent } from "react";
import type { Review } from "@6ixxy/shared";
import { useAuth } from "@/lib/auth";
import { createReview, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/Button";

export default function ReviewsSection({
  productId,
  initialReviews,
}: {
  productId: string;
  initialReviews: Review[];
}) {
  const { user, token } = useAuth();
  const [reviews, setReviews] = useState(initialReviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const alreadyReviewed = user ? reviews.some((r) => r.userId === user.id) : false;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token || !user) return;
    setError(null);
    setSubmitting(true);
    try {
      const review = await createReview(token, { productId, rating, comment: comment || undefined });
      setReviews((prev) => [{ ...review, user: { id: user.id, name: user.name } }, ...prev]);
      setComment("");
      setRating(5);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't submit your review — try again");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-16 border-t border-text/10 pt-10">
      <h2 className="font-display text-2xl font-bold mb-6">
        Reviews {reviews.length > 0 && <span className="text-text-dim font-normal">({reviews.length})</span>}
      </h2>

      {reviews.length === 0 ? (
        <p className="text-text-dim text-sm mb-8">No reviews yet — be the first.</p>
      ) : (
        <div className="flex flex-col gap-4 mb-10">
          {reviews.map((review) => (
            <div key={review.id} className="rounded-2xl border border-text/10 bg-bg-card p-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold text-sm">{review.user?.name ?? "Customer"}</span>
                <span className="text-accent-2 text-sm font-semibold">
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </span>
              </div>
              {review.comment && <p className="text-text-dim text-sm">{review.comment}</p>}
            </div>
          ))}
        </div>
      )}

      {user && !alreadyReviewed && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 max-w-md">
          <p className="text-xs uppercase tracking-wide text-text-dim">Leave a review</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className={`text-2xl leading-none ${n <= rating ? "text-accent-2" : "text-text-faint"}`}
                aria-label={`${n} star${n === 1 ? "" : "s"}`}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Optional comment"
            rows={3}
            className="w-full rounded-md border border-text/15 bg-bg-card px-3.5 py-2.5 text-sm text-text placeholder:text-text-faint focus:border-accent-2 focus:outline-none"
          />
          {error && <p className="text-sm text-accent">{error}</p>}
          <Button type="submit" disabled={submitting} className="self-start">
            {submitting ? "Submitting…" : "Submit review"}
          </Button>
        </form>
      )}
    </section>
  );
}