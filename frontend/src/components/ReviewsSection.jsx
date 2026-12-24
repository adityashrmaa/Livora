
import { useEffect, useState } from "react";
import { Star, Send, MessageSquare, LoaderCircle } from "lucide-react";
import api from "../api/axios";

export default function ReviewsSection({ resourceType, resourceId, user }) {
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    averageRating: 0,
    totalReviews: 0
  });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [eligible, setEligible] = useState(false);

  const loadReviews = async () => {
    try {
      setLoading(true);
      const params = { type: resourceType, resourceId };

      const [reviewsResponse, summaryResponse] = await Promise.all([
        api.get("/reviews", { params }),
        api.get("/reviews/summary", { params })
      ]);

      setReviews(reviewsResponse.data || []);
      setSummary(summaryResponse.data || {
        averageRating: 0,
        totalReviews: 0
      });
    } catch (err) {
      setError("Unable to load reviews. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!resourceId) return;

    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const params = { type: resourceType, resourceId };

        const [reviewsResponse, summaryResponse] = await Promise.all([
          api.get("/reviews", { params }),
          api.get("/reviews/summary", { params })
        ]);

        if (active) {
          setReviews(reviewsResponse.data || []);
          setSummary(summaryResponse.data || {
            averageRating: 0,
            totalReviews: 0
          });
        }
      } catch {
        if (active) setError("Unable to load reviews.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [resourceType, resourceId]);

  useEffect(() => {
    let active = true;

    const checkEligibility = async () => {
      setEligible(false);

      if (!user?.id) return;

      try {
        const response = await api.get("/bookings/my");
        const completed = (response.data || []).some(booking =>
          booking.status === "COMPLETED" &&
          booking.resourceType === resourceType &&
          String(booking.resourceId) === String(resourceId)
        );

        if (active) setEligible(completed);
      } catch {
        if (active) setEligible(false);
      }
    };

    checkEligibility();

    return () => {
      active = false;
    };
  }, [user?.id, resourceType, resourceId]);

  const submitReview = async (e) => {
    e.preventDefault();

    if (!user?.id) {
      setError("Please log in to submit a review.");
      return;
    }

    if (!comment.trim()) {
      setError("Please write your experience before submitting.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setNotice("");

      await api.post("/reviews", {
        resourceType,
        resourceId: Number(resourceId),
        rating,
        comment: comment.trim()
      });

      setComment("");
      setRating(5);
      setNotice("Your review has been submitted successfully!");

      await loadReviews();
    } catch (err) {
      const status = err.response?.status;

      if (status === 403) {
        setError("You can submit a review only after completing a booking.");
      } else if (status === 409) {
        setError("You have already reviewed this listing.");
      } else {
        setError(
          err.response?.data?.message ||
          "Unable to submit your review. Please try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const StarRating = ({ value, size = 18 }) => (
    <span className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(number => (
        <Star
          key={number}
          size={size}
          className={
            number <= value
              ? "fill-yellow-400 text-yellow-400"
              : "text-gray-300"
          }
        />
      ))}
    </span>
  );

  return (
    <section className="mt-12 rounded-3xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquare className="text-[var(--dwello-secondary)]" />
            <h2 className="text-2xl font-extrabold text-[var(--dwello-text)]">
              Customer Reviews
            </h2>
          </div>
          <p className="mt-2 text-sm text-[var(--dwello-muted)]">
            Real experiences shared by Livora customers.
          </p>
        </div>

        <div className="rounded-2xl bg-[#E5F3F0] px-5 py-3">
          <div className="flex items-center gap-2">
            <Star className="fill-yellow-400 text-yellow-400" />
            <span className="text-2xl font-extrabold">
              {Number(summary.averageRating || 0).toFixed(1)}
            </span>
          </div>
          <p className="text-xs text-[var(--dwello-muted)]">
            {summary.totalReviews} reviews
          </p>
        </div>
      </div>

      <div className="my-7 border-t border-[var(--dwello-border)]" />

      {loading ? (
        <div className="flex items-center gap-2 py-8 text-[var(--dwello-muted)]">
          <LoaderCircle className="animate-spin" />
          Loading reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl bg-[#F8F3EA] p-8 text-center">
          <MessageSquare className="mx-auto mb-3 text-[#A99578]" size={32} />
          <h3 className="font-bold">No reviews yet</h3>
          <p className="mt-2 text-sm text-[var(--dwello-muted)]">
            Be the first customer to share your experience!
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {reviews.map(review => (
            <article
              key={review.id}
              className="rounded-2xl border border-[var(--dwello-border)] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-[var(--dwello-text)]">
                    {review.reviewerName}
                  </h3>
                  <div className="mt-2">
                    <StarRating value={review.rating} />
                  </div>
                </div>

                <span className="text-xs text-[var(--dwello-muted)]">
                  {review.createdAt
                    ? new Date(review.createdAt).toLocaleDateString("en-IN")
                    : ""}
                </span>
              </div>

              <p className="mt-4 leading-7 text-[var(--dwello-muted)]">
                {review.comment}
              </p>
            </article>
          ))}
        </div>
      )}

      <div className="my-7 border-t border-[var(--dwello-border)]" />

      <div>
        <h3 className="text-lg font-bold text-[var(--dwello-text)]">
          Write a Review
        </h3>

        {!user ? (
          <p className="mt-3 text-sm text-[var(--dwello-muted)]">
            Please log in as a customer to write a review.
          </p>
        ) : !eligible ? (
          <p className="mt-3 rounded-xl bg-[#F8F3EA] p-4 text-sm text-[var(--dwello-muted)]">
            You can write a review after your booking for this listing has been completed.
          </p>
        ) : reviews.some(review => review.reviewerName === user.name) ? (
          <p className="mt-3 rounded-xl bg-[#E5F3F0] p-4 text-sm text-[var(--dwello-muted)]">
            You have already reviewed this listing.
          </p>
        ) : (
          <form onSubmit={submitReview} className="mt-5 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Your rating
              </label>

              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(number => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setRating(number)}
                    aria-label={`Rate ${number} out of 5`}
                  >
                    <Star
                      size={30}
                      className={
                        number <= rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Share your experience with this listing..."
              maxLength={1000}
              rows={4}
              className="w-full rounded-xl border border-[var(--dwello-border)] bg-[var(--dwello-surface)] p-4 outline-none focus:border-[var(--dwello-secondary)]"
            />

            <div className="text-right text-xs text-[var(--dwello-muted)]">
              {comment.length}/1000 characters
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--dwello-primary)] px-6 py-3 font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Review"}
              <Send size={16} />
            </button>
          </form>
        )}

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {notice && (
          <p className="mt-4 rounded-xl bg-[#E5F3F0] p-3 text-sm text-[#08786E]">
            {notice}
          </p>
        )}
      </div>
    </section>
  );
}
