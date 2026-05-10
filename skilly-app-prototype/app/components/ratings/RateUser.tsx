import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, Star, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { ScrollToTop } from "../ui/ScrollToTop";

export function RateUser() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const user = {
    name: "Sarah Chen",
    avatar: "SC",
    skill: "Python Programming",
  };

  const handleSubmit = () => {
    if (rating === 0) {
      toast.error("Rating required", {
        description: "Please select a star rating before submitting",
      });
      return;
    }

    if (comment.length > 500) {
      toast.error("Comment too long", {
        description: "Please keep your comment under 500 characters",
      });
      return;
    }

    setIsSubmitting(true);
    toast.loading("Submitting your rating...", { id: "submit-rating" });

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      toast.success("Rating submitted successfully!", {
        id: "submit-rating",
        description: `Your ${rating}-star rating has been added to ${user.name}'s profile`,
      });

      setTimeout(() => {
        navigate("/app/ratings");
      }, 2000);
    }, 1500);
  };

  const ratingLabels = ["Poor", "Fair", "Good", "Very Good", "Excellent"];

  if (submitted) {
    return (
      <div className="max-w-4xl mx-auto p-4 pb-20">
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-semibold mb-2">Thank you for your feedback!</h2>
          <p className="text-gray-600 mb-4">
            Your rating has been submitted and will be visible on {user.name}'s profile
          </p>
          <p className="text-sm text-gray-500">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <ScrollToTop />
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h1 className="text-2xl font-semibold mb-6">Rate Your Experience</h1>

        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-2xl mx-auto mb-3">
            {user.avatar}
          </div>
          <h3 className="font-medium text-lg">{user.name}</h3>
          <p className="text-gray-600">{user.skill}</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-4 text-center">
              How was your experience? <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center justify-center gap-3 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => {
                    setRating(star);
                    toast.success(`${ratingLabels[star - 1]} rating selected`, {
                      description: `You gave ${star} star${star !== 1 ? 's' : ''}`,
                    });
                  }}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  disabled={isSubmitting}
                  className="transition-all hover:scale-125 active:scale-95 disabled:opacity-50"
                >
                  <Star
                    className={`w-14 h-14 transition-all ${
                      star <= (hoverRating || rating)
                        ? "fill-yellow-400 text-yellow-400 drop-shadow-lg"
                        : "text-gray-300 hover:text-gray-400"
                    }`}
                  />
                </button>
              ))}
            </div>
            {(hoverRating > 0 || rating > 0) && (
              <div className={`text-center py-3 px-6 rounded-xl mb-4 transition-all ${
                (hoverRating || rating) >= 4
                  ? "bg-green-100 border-2 border-green-400"
                  : (hoverRating || rating) === 3
                  ? "bg-yellow-100 border-2 border-yellow-400"
                  : "bg-red-100 border-2 border-red-400"
              }`}>
                <p className={`text-lg font-bold ${
                  (hoverRating || rating) >= 4
                    ? "text-green-800"
                    : (hoverRating || rating) === 3
                    ? "text-yellow-800"
                    : "text-red-800"
                }`}>
                  {ratingLabels[(hoverRating || rating) - 1]}
                </p>
                <p className="text-sm text-gray-700 mt-1">
                  {(hoverRating || rating) >= 4 && "Great experience! 🎉"}
                  {(hoverRating || rating) === 3 && "Good session 👍"}
                  {(hoverRating || rating) <= 2 && "We appreciate your honest feedback"}
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Share your feedback (optional, max 500 characters)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="What did you learn? How was the teaching style? Would you recommend this person?"
            />
            <div className="flex items-center justify-between mt-1">
              <p className="text-xs text-gray-500">
                Your feedback will be public and help other users
              </p>
              <p
                className={`text-sm ${
                  comment.length > 500
                    ? "text-red-600"
                    : comment.length > 450
                    ? "text-yellow-600"
                    : "text-gray-500"
                }`}
              >
                {comment.length}/500
              </p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Reminder:</strong> Ratings are permanent and cannot be changed once submitted. Please rate honestly and fairly.
            </p>
          </div>

          <button
            onClick={handleSubmit}
            disabled={rating === 0 || isSubmitting || comment.length > 500}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Rating"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
