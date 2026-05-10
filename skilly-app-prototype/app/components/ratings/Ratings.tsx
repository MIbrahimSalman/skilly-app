import { Link } from "react-router";
import { Star, Award } from "lucide-react";
import { ScrollToTop } from "../ui/ScrollToTop";

export function Ratings() {
  const receivedRatings = [
    {
      id: 1,
      rating: 5,
      date: "2 weeks ago",
      comment:
        "Alex is an amazing teacher! Very patient and knowledgeable about web development. Learned so much in our sessions.",
      skill: "Web Development",
    },
    {
      id: 2,
      rating: 5,
      date: "1 month ago",
      comment:
        "Great Spanish lessons! Alex made learning fun and practical. Highly recommend for anyone wanting to learn Spanish.",
      skill: "Spanish Language",
    },
    {
      id: 3,
      rating: 4,
      date: "2 months ago",
      comment:
        "Really helpful photography tips and techniques. Would definitely exchange skills again!",
      skill: "Photography",
    },
    {
      id: 4,
      rating: 5,
      date: "2 months ago",
      comment: "Excellent web development sessions. Very clear explanations and great examples.",
      skill: "Web Development",
    },
  ];

  const givenRatings = [
    {
      id: 1,
      to: "Sarah Chen",
      avatar: "SC",
      rating: 5,
      date: "2 weeks ago",
      comment: "Excellent Python teacher. Clear explanations and very helpful examples.",
      skill: "Python Programming",
    },
    {
      id: 2,
      to: "James Wilson",
      avatar: "JW",
      rating: 5,
      date: "3 weeks ago",
      comment: "Great guitar instructor! Very patient and encouraging.",
      skill: "Guitar Basics",
    },
  ];

  const averageRating = 4.8;
  const totalRatings = receivedRatings.length;

  const ratingDistribution = [
    { stars: 5, count: 12 },
    { stars: 4, count: 4 },
    { stars: 3, count: 2 },
    { stars: 2, count: 0 },
    { stars: 1, count: 0 },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <ScrollToTop />
      <h1 className="text-2xl font-semibold mb-6">Ratings & Reviews</h1>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-start gap-6 mb-6">
          <div className="text-center">
            <div className="text-5xl font-bold text-gray-900 mb-2">{averageRating}</div>
            <div className="flex items-center justify-center gap-1 mb-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 ${
                    i < Math.round(averageRating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-gray-600">{totalRatings} reviews</p>
          </div>

          <div className="flex-1 min-w-0">
            {ratingDistribution.map((item) => (
              <div key={item.stars} className="flex items-center gap-3 mb-2">
                <div className="flex items-center gap-1 w-12 flex-shrink-0">
                  <span className="text-sm">{item.stars}</span>
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                </div>
                <div className="flex-1 bg-gray-200 rounded-full h-2 min-w-0 overflow-hidden">
                  <div
                    className="bg-yellow-400 h-2 rounded-full transition-all"
                    style={{ width: `${(item.count / totalRatings) * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm text-gray-600 w-8 flex-shrink-0 text-right">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 p-4 bg-blue-50 rounded-lg">
          <Award className="w-5 h-5 text-blue-600" />
          <p className="text-sm text-blue-800">
            <strong>Great work!</strong> Your rating is higher than 85% of users on Skilly
          </p>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Received Reviews ({receivedRatings.length})</h2>
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-1">
            <p className="text-xs text-blue-800 font-medium">All reviews are anonymous</p>
          </div>
        </div>
        <div className="space-y-4">
          {receivedRatings.map((review) => (
            <div key={review.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-semibold flex-shrink-0">
                  ?
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-medium text-gray-600">Anonymous User</h4>
                      <p className="text-xs text-gray-500">{review.date}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">{review.comment}</p>
                  <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
                    {review.skill}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <h2 className="font-semibold mb-4">Reviews You've Given ({givenRatings.length})</h2>
        <div className="space-y-4">
          {givenRatings.map((review) => (
            <div key={review.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold flex-shrink-0">
                  {review.avatar}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-medium">{review.to}</h4>
                      <p className="text-xs text-gray-500">{review.date}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">{review.comment}</p>
                  <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
                    {review.skill}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
