import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Star, MapPin, Calendar, Award, Edit2, Settings, LogOut, BadgeCheck, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { ScrollToTop } from "../ui/ScrollToTop";

export function Profile() {
  const navigate = useNavigate();
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  const handleSignOut = () => {
    toast.loading("Signing out...", { id: "sign-out" });
    setTimeout(() => {
      toast.success("Signed out successfully", {
        id: "sign-out",
        description: "You have been logged out of your account",
      });
      navigate("/");
    }, 1000);
  };

  const userProfile = {
    name: "Alex Martinez",
    avatar: "AM",
    bio: "Passionate learner and teacher. Love exploring new skills and helping others grow. Always looking for meaningful exchanges!",
    location: "Los Angeles, CA",
    memberSince: "January 2025",
    rating: 4.8,
    totalExchanges: 18,
    offeredSkills: [
      {
        title: "Web Development",
        category: "Programming",
        proficiency: "Advanced",
        description: "Full-stack web development with React, Node.js, and databases",
      },
      {
        title: "Photography",
        category: "Creative",
        proficiency: "Intermediate",
        description: "Portrait and landscape photography, photo editing",
      },
      {
        title: "Spanish Language",
        category: "Language",
        proficiency: "Advanced",
        description: "Native speaker, can teach conversational and business Spanish",
      },
    ],
    wantedSkills: [
      { title: "Piano", category: "Music" },
      { title: "Cooking", category: "Culinary" },
      { title: "Data Science", category: "Programming" },
    ],
    availability: {
      Monday: ["9:00 AM - 12:00 PM", "2:00 PM - 5:00 PM"],
      Wednesday: ["9:00 AM - 12:00 PM"],
      Friday: ["2:00 PM - 6:00 PM"],
      Saturday: ["10:00 AM - 4:00 PM"],
    },
  };

  const recentReviews = [
    {
      id: 1,
      from: "Sarah Chen",
      avatar: "SC",
      rating: 5,
      date: "2 weeks ago",
      comment:
        "Alex is an amazing teacher! Very patient and knowledgeable about web development. Learned so much in our sessions.",
      skill: "Web Development",
    },
    {
      id: 2,
      from: "Michael Torres",
      avatar: "MT",
      rating: 5,
      date: "1 month ago",
      comment:
        "Great Spanish lessons! Alex made learning fun and practical. Highly recommend for anyone wanting to learn Spanish.",
      skill: "Spanish Language",
    },
    {
      id: 3,
      from: "Emily Watson",
      avatar: "EW",
      rating: 4,
      date: "2 months ago",
      comment:
        "Really helpful photography tips and techniques. Would definitely exchange skills again!",
      skill: "Photography",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <ScrollToTop />
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-4">
        <div className="h-24 bg-gradient-to-r from-blue-400 to-purple-500"></div>
        <div className="px-6 pb-6">
          <div className="flex items-start justify-between -mt-12 mb-4">
            <div className="w-24 h-24 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full border-4 border-white flex items-center justify-center text-white font-bold text-2xl">
              {userProfile.avatar}
            </div>
            <div className="flex gap-2 mt-14">
              <Link
                to="/app/profile/edit"
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
                Edit Profile
              </Link>
              <Link
                to="/app/settings"
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Settings className="w-5 h-5" />
              </Link>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-semibold">{userProfile.name}</h1>
              <BadgeCheck className="w-6 h-6 text-blue-500" />
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {userProfile.location}
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                Member since {userProfile.memberSince}
              </div>
            </div>
            <p className="text-gray-700">{userProfile.bio}</p>
          </div>

          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-yellow-500">
                <Star className="w-5 h-5 fill-current" />
                <span className="font-semibold">{userProfile.rating}</span>
              </div>
              <span className="text-sm text-gray-600">Rating</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Award className="w-5 h-5 text-blue-600" />
                <span className="font-semibold">{userProfile.totalExchanges}</span>
              </div>
              <span className="text-sm text-gray-600">Exchanges</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <h2 className="font-semibold mb-4">Skills I Offer</h2>
        <div className="space-y-4">
          {userProfile.offeredSkills.map((skill, index) => (
            <div key={index} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-medium">{skill.title}</h3>
                  <p className="text-sm text-gray-600">{skill.category}</p>
                </div>
                <span className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                  {skill.proficiency}
                </span>
              </div>
              <p className="text-sm text-gray-700">{skill.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <h2 className="font-semibold mb-4">Skills I Want to Learn</h2>
        <div className="flex flex-wrap gap-2">
          {userProfile.wantedSkills.map((skill, index) => (
            <div key={index} className="bg-gray-100 px-4 py-2 rounded-lg">
              <p className="font-medium text-sm">{skill.title}</p>
              <p className="text-xs text-gray-600">{skill.category}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <h2 className="font-semibold mb-4">Weekly Availability</h2>
        <div className="space-y-3">
          {Object.entries(userProfile.availability).map(([day, times]) => (
            <div key={day} className="flex items-start gap-3">
              <div className="w-24 font-medium text-sm text-gray-700">{day}</div>
              <div className="flex-1 flex flex-wrap gap-2">
                {times.map((time, index) => (
                  <span key={index} className="text-sm bg-green-50 text-green-700 px-3 py-1 rounded-lg">
                    {time}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Reviews ({recentReviews.length})</h2>
          <Link to="/app/ratings" className="text-sm text-blue-600 hover:text-blue-700">
            View all
          </Link>
        </div>
        <div className="space-y-4">
          {recentReviews.map((review) => (
            <div key={review.id} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold flex-shrink-0">
                  {review.avatar}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <h4 className="font-medium text-sm">{review.from}</h4>
                      <p className="text-xs text-gray-500">{review.date}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-1">{review.comment}</p>
                  <span className="text-xs text-gray-500">For: {review.skill}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={() => setShowSignOutConfirm(true)}
        className="w-full flex items-center justify-center gap-2 bg-white border-2 border-red-300 text-red-600 py-3 rounded-lg hover:bg-red-50 active:bg-red-100 transition-all font-bold shadow-md hover:shadow-lg"
      >
        <LogOut className="w-5 h-5" />
        Sign Out
      </button>

      {showSignOutConfirm && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSignOutConfirm(false);
          }}
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <LogOut className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Sign Out</h3>
                <p className="text-sm text-gray-600">Are you sure?</p>
              </div>
            </div>

            <p className="text-gray-700 mb-6">
              You will be redirected to the login page. You can sign back in anytime with your credentials.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSignOutConfirm(false)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-all font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSignOut}
                className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 active:bg-red-800 transition-all font-bold shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
