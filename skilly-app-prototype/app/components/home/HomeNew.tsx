import { Link } from "react-router";
import { Star, Calendar, BookOpen, Users, Plus } from "lucide-react";
import { ScrollToTop } from "../ui/ScrollToTop";

export function Home() {
  const exploreItems = [
    {
      id: 1,
      title: "Upcoming Sessions",
      icon: Calendar,
      bgColor: "bg-yellow-50",
      iconColor: "text-yellow-600",
      path: "/app/sessions",
    },
    {
      id: 2,
      title: "Rating & Feedback",
      icon: Star,
      bgColor: "bg-pink-50",
      iconColor: "text-pink-600",
      path: "/app/ratings",
    },
    {
      id: 3,
      title: "Content",
      icon: BookOpen,
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600",
      path: "/app/content",
    },
    {
      id: 4,
      title: "Recommended Matches",
      icon: Users,
      bgColor: "bg-green-50",
      iconColor: "text-green-600",
      path: "/app/search",
    },
  ];

  return (
    <div className="max-w-2xl mx-auto p-4 pb-24">
      <ScrollToTop />
      {/* Welcome Section */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome <span className="text-yellow-500">Back!</span>
        </h1>
      </div>

      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-yellow-300 via-yellow-200 to-yellow-100 rounded-3xl p-6 mb-6 relative overflow-hidden shadow-lg">
        <div className="relative z-10">
          <div className="bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full inline-block mb-3">
            JOIN NOW
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">LIVE SESSION</h2>
          <p className="text-sm text-gray-700 mb-1">Share Skills & Learn Together</p>
          <p className="text-xs text-gray-600">In Real-Time</p>
        </div>
        <div className="absolute right-0 bottom-0 w-32 h-32 opacity-20">
          <div className="w-full h-full bg-yellow-400 rounded-full transform translate-x-8 translate-y-8"></div>
        </div>
      </div>

      {/* Explore Section */}
      <div className="mb-4">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Explore</h2>

        <div className="grid grid-cols-2 gap-3">
          {exploreItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                to={item.path}
                className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className={`w-12 h-12 ${item.bgColor} rounded-xl flex items-center justify-center mb-3`}>
                  <Icon className={`w-6 h-6 ${item.iconColor}`} />
                </div>
                <h3 className="text-sm font-bold text-gray-900 leading-tight">
                  {item.title}
                </h3>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Floating Plus Button - Upload Content */}
      <Link
        to="/app/content/upload"
        className="fixed bottom-24 right-6 z-50 w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-full shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center justify-center group"
        aria-label="Upload content"
      >
        <Plus className="w-7 h-7 group-hover:rotate-90 transition-transform duration-300" />
      </Link>
    </div>
  );
}
