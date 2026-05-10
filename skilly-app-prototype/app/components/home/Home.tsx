import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Star, Clock, Video, TrendingUp, Users, ChevronRight, Calendar, UserPlus, X, Check } from "lucide-react";
import { toast } from "sonner";
import { OnboardingCarousel } from "../onboarding/OnboardingCarousel";

export function Home() {
  const [scrollY, setScrollY] = useState(0);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
    return !hasSeenOnboarding;
  });
  const [connectionRequests, setConnectionRequests] = useState([
    {
      id: 1,
      name: "David Chen",
      avatar: "DC",
      message: "Hi! I'd love to learn Web Development from you. I can teach you Photography in return. I have 5 years of experience!",
      offeredSkill: "Photography",
      wantedSkill: "Web Development",
      date: "2 hours ago",
    },
    {
      id: 2,
      name: "Maria Garcia",
      avatar: "MG",
      message: "Hey! I'm interested in learning Spanish from you. I can help you with Data Science. Looking forward to connecting!",
      offeredSkill: "Data Science",
      wantedSkill: "Spanish Language",
      date: "5 hours ago",
    },
  ]);

  useEffect(() => {
    const handleScroll = (e: any) => {
      setScrollY(e.target.scrollTop);
    };

    const main = document.querySelector("main");
    main?.addEventListener("scroll", handleScroll);
    return () => main?.removeEventListener("scroll", handleScroll);
  }, []);

  const handleAcceptRequest = (requestId: number) => {
    const request = connectionRequests.find(r => r.id === requestId);
    setConnectionRequests(connectionRequests.filter(r => r.id !== requestId));
    toast.success("Connection accepted!", {
      description: `You're now connected with ${request?.name}. You can schedule sessions now.`,
    });
  };

  const handleCompleteOnboarding = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    setShowOnboarding(false);
    toast.success("Welcome to Skilly!", {
      description: "Let's start your skill exchange journey!",
    });
  };

  const handleDeclineRequest = (requestId: number) => {
    const request = connectionRequests.find(r => r.id === requestId);
    setConnectionRequests(connectionRequests.filter(r => r.id !== requestId));
    toast.success("Request declined", {
      description: `${request?.name} has been notified`,
    });
  };

  const upcomingSessions = [
    {
      id: 1,
      user: "Sarah Chen",
      avatar: "SC",
      skill: "Python Programming",
      date: "Today",
      time: "2:00 PM",
      meetLink: "https://meet.google.com/abc-defg-hij",
      type: "trial",
    },
    {
      id: 2,
      user: "James Wilson",
      avatar: "JW",
      skill: "Guitar Basics",
      date: "Tomorrow",
      time: "4:30 PM",
      meetLink: "https://meet.google.com/xyz-uvwx-rst",
      type: "full",
    },
  ];

  const matchSuggestions = [
    {
      id: 1,
      name: "Emma Rodriguez",
      avatar: "ER",
      location: "San Francisco, CA",
      rating: 4.9,
      totalExchanges: 23,
      matchScore: 95,
      offers: ["React Development", "UI/UX Design"],
      wants: ["Python Programming", "Data Analysis"],
      mutualSkills: ["React Development", "Python Programming"],
    },
    {
      id: 2,
      name: "Michael Park",
      avatar: "MP",
      location: "New York, NY",
      rating: 4.7,
      totalExchanges: 15,
      matchScore: 88,
      offers: ["Photography", "Video Editing"],
      wants: ["Web Development", "Graphic Design"],
      mutualSkills: ["Video Editing", "Web Development"],
    },
    {
      id: 3,
      name: "Lisa Anderson",
      avatar: "LA",
      location: "Austin, TX",
      rating: 5.0,
      totalExchanges: 31,
      matchScore: 82,
      offers: ["Spanish Language", "Cooking"],
      wants: ["Guitar", "Music Theory"],
      mutualSkills: ["Spanish Language", "Guitar"],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-1">Welcome back, Alex!</h1>
        <p className="text-gray-600">
          {connectionRequests.length > 0 && (
            <span className="text-blue-600 font-medium">
              {connectionRequests.length} new connection request{connectionRequests.length !== 1 ? 's' : ''} • {" "}
            </span>
          )}
          {upcomingSessions.length} upcoming session{upcomingSessions.length !== 1 ? 's' : ''}
        </p>
      </div>

      {connectionRequests.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <UserPlus className="w-5 h-5 text-blue-600" />
            <h2 className="font-semibold">Connection Requests ({connectionRequests.length})</h2>
          </div>
          <div className="space-y-3">
            {connectionRequests.map((request) => (
              <div
                key={request.id}
                className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
                    {request.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="font-bold text-gray-900">{request.name}</h3>
                        <p className="text-xs text-gray-600">{request.date}</p>
                      </div>
                    </div>

                    <div className="bg-white rounded-lg p-3 mb-3 border border-blue-200">
                      <p className="text-sm text-gray-800 italic">"{request.message}"</p>
                    </div>

                    <div className="flex items-center gap-2 mb-3 text-sm">
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full font-medium">
                        Offers: {request.offeredSkill}
                      </span>
                      <span className="text-gray-400">→</span>
                      <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full font-medium">
                        Wants: {request.wantedSkill}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAcceptRequest(request.id)}
                        className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 active:bg-green-800 transition-all text-sm font-bold shadow-md hover:shadow-lg"
                      >
                        <Check className="w-4 h-4" />
                        Accept
                      </button>
                      <button
                        onClick={() => handleDeclineRequest(request.id)}
                        className="flex items-center gap-2 border-2 border-red-300 text-red-700 bg-white px-4 py-2 rounded-lg hover:bg-red-50 active:bg-red-100 transition-all text-sm font-medium"
                      >
                        <X className="w-4 h-4" />
                        Decline
                      </button>
                      <Link
                        to={`/app/match/${request.id}`}
                        className="flex items-center gap-2 border-2 border-blue-300 text-blue-700 bg-white px-4 py-2 rounded-lg hover:bg-blue-50 active:bg-blue-100 transition-all text-sm font-medium"
                      >
                        View Profile
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {upcomingSessions.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Upcoming Sessions</h2>
            <Link to="/app/sessions" className="text-sm text-blue-600 hover:text-blue-700">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingSessions.map((session) => (
              <div
                key={session.id}
                className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold flex-shrink-0">
                    {session.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-medium">{session.user}</h3>
                        <p className="text-sm text-gray-600">{session.skill}</p>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          session.type === "trial"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {session.type === "trial" ? "Trial Session" : "Full Session"}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {session.date}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {session.time}
                      </div>
                    </div>
                    <a
                      href={session.meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      <Video className="w-4 h-4" />
                      Join Google Meet
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-800">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <p>
                You'll receive reminder notifications 24 hours and 1 hour before each session
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-semibold">Recommended Matches</h2>
            <p className="text-sm text-gray-600">Based on your skills and interests</p>
          </div>
          <Link to="/app/search" className="text-sm text-blue-600 hover:text-blue-700">
            Search all
          </Link>
        </div>

        <div className="space-y-4">
          {matchSuggestions.map((match) => (
            <Link
              key={match.id}
              to={`/app/match/${match.id}`}
              className="block bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
                  {match.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div>
                      <h3 className="font-medium">{match.name}</h3>
                      <p className="text-sm text-gray-600">{match.location}</p>
                    </div>
                    <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-1 rounded-lg text-sm font-medium">
                      <TrendingUp className="w-4 h-4" />
                      {match.matchScore}% match
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-gray-600 mb-3">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      {match.rating}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {match.totalExchanges} exchanges
                    </div>
                  </div>

                  <div className="space-y-2 mb-3">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Offers:</p>
                      <div className="flex flex-wrap gap-1">
                        {match.offers.map((skill, index) => (
                          <span
                            key={index}
                            className={`text-xs px-2 py-1 rounded-full ${
                              match.mutualSkills.includes(skill)
                                ? "bg-blue-100 text-blue-700 font-medium"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Wants to learn:</p>
                      <div className="flex flex-wrap gap-1">
                        {match.wants.map((skill, index) => (
                          <span
                            key={index}
                            className={`text-xs px-2 py-1 rounded-full ${
                              match.mutualSkills.includes(skill)
                                ? "bg-blue-100 text-blue-700 font-medium"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="text-sm text-gray-600">
                      {match.mutualSkills.length} mutual skill
                      {match.mutualSkills.length !== 1 ? "s" : ""}
                    </span>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {scrollY > 400 && (
        <button
          onClick={() => {
            const main = document.querySelector("main");
            main?.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="fixed bottom-20 right-4 w-12 h-12 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 transition-colors z-10"
        >
          <ChevronRight className="w-6 h-6 -rotate-90" />
        </button>
      )}
      {showOnboarding && <OnboardingCarousel onComplete={handleCompleteOnboarding} />}
    </div>
  );
}
