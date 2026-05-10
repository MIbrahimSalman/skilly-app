import { useState, useRef, TouchEvent } from "react";
import { Link } from "react-router";
import { UserPlus, Check, X, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { ScrollToTop } from "../ui/ScrollToTop";

export function ConnectionRequests() {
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
    {
      id: 3,
      name: "Alex Thompson",
      avatar: "AT",
      message: "Would love to exchange skills! I can teach you Piano and I'm eager to learn Graphic Design from you.",
      offeredSkill: "Piano",
      wantedSkill: "Graphic Design",
      date: "1 day ago",
    },
  ]);

  const handleAcceptRequest = (requestId: number) => {
    const request = connectionRequests.find((r) => r.id === requestId);
    setConnectionRequests(connectionRequests.filter((r) => r.id !== requestId));
    toast.success("Connection accepted!", {
      description: `You're now connected with ${request?.name}. You can schedule sessions now.`,
    });
  };

  const undoTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [swipeState, setSwipeState] = useState<{ [key: number]: number }>({});
  const touchStartX = useRef<number>(0);
  const touchCurrentX = useRef<number>(0);

  const handleTouchStart = (e: TouchEvent, requestId: number) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: TouchEvent, requestId: number) => {
    touchCurrentX.current = e.touches[0].clientX;
    const diff = touchCurrentX.current - touchStartX.current;

    // Limit swipe distance
    const maxSwipe = 120;
    const limitedDiff = Math.max(-maxSwipe, Math.min(maxSwipe, diff));

    setSwipeState((prev) => ({ ...prev, [requestId]: limitedDiff }));
  };

  const handleTouchEnd = (e: TouchEvent, requestId: number) => {
    const diff = touchCurrentX.current - touchStartX.current;
    const threshold = 80;

    if (diff > threshold) {
      // Swipe right - Accept
      handleAcceptRequest(requestId);
    } else if (diff < -threshold) {
      // Swipe left - Decline
      handleDeclineRequest(requestId);
    }

    // Reset swipe state
    setSwipeState((prev) => ({ ...prev, [requestId]: 0 }));
    touchStartX.current = 0;
    touchCurrentX.current = 0;
  };

  const handleDeclineRequest = (requestId: number) => {
    const request = connectionRequests.find((r) => r.id === requestId);
    if (!request) return;

    // Remove from list immediately
    setConnectionRequests(connectionRequests.filter((r) => r.id !== requestId));

    // Show undo toast for 5 seconds
    const toastId = toast.success("Request declined", {
      description: `${request.name} has been notified`,
      duration: 5000,
      action: {
        label: "UNDO",
        onClick: () => {
          // Restore the request
          setConnectionRequests((prev) => [...prev, request]);
          if (undoTimeoutRef.current) {
            clearTimeout(undoTimeoutRef.current);
          }
          toast.success("Request restored", {
            description: `${request.name}'s request has been restored`,
          });
        },
      },
    });

    // Set timeout to finalize decline after 5 seconds
    undoTimeoutRef.current = setTimeout(() => {
      // Decline is permanent after 5 seconds
      console.log(`Request from ${request.name} permanently declined`);
    }, 5000);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <ScrollToTop />
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-1">Connection Requests</h1>
        <p className="text-gray-600">
          {connectionRequests.length} pending request{connectionRequests.length !== 1 ? 's' : ''}
        </p>
      </div>

      {connectionRequests.length > 0 ? (
        <div className="space-y-4">
          {connectionRequests.map((request) => {
            const swipeOffset = swipeState[request.id] || 0;
            const swipeDirection = swipeOffset > 0 ? 'right' : swipeOffset < 0 ? 'left' : 'none';

            return (
            <div
              key={request.id}
              className="relative overflow-hidden rounded-xl"
              onTouchStart={(e) => handleTouchStart(e, request.id)}
              onTouchMove={(e) => handleTouchMove(e, request.id)}
              onTouchEnd={(e) => handleTouchEnd(e, request.id)}
            >
              {/* Swipe indicators */}
              {swipeDirection === 'right' && (
                <div className="absolute inset-0 bg-green-500 rounded-xl flex items-center justify-start pl-6 z-0">
                  <Check className="w-8 h-8 text-white" />
                  <span className="ml-2 text-white font-bold text-lg">Accept</span>
                </div>
              )}
              {swipeDirection === 'left' && (
                <div className="absolute inset-0 bg-red-500 rounded-xl flex items-center justify-end pr-6 z-0">
                  <span className="mr-2 text-white font-bold text-lg">Decline</span>
                  <X className="w-8 h-8 text-white" />
                </div>
              )}

              <div
                className="bg-white rounded-xl border-2 border-gray-200 p-4 hover:shadow-md transition-shadow relative z-10"
                style={{
                  transform: `translateX(${swipeOffset}px)`,
                  transition: swipeOffset === 0 ? 'transform 0.3s ease-out' : 'none',
                }}
              >
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
                  {request.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="font-bold text-gray-900">{request.name}</h3>
                      <p className="text-xs text-gray-600">{request.date}</p>
                    </div>
                  </div>

                  <div className="bg-blue-50 rounded-lg p-3 mb-3 border border-blue-200">
                    <p className="text-sm text-gray-800 italic">"{request.message}"</p>
                  </div>

                  <div className="flex items-center gap-2 mb-3 text-sm flex-wrap">
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full font-medium text-xs">
                      Offers: {request.offeredSkill}
                    </span>
                    <span className="text-gray-400">→</span>
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full font-medium text-xs">
                      Wants: {request.wantedSkill}
                    </span>
                  </div>

                  <div className="flex gap-2 flex-wrap">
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
            </div>
          );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <UserPlus className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No connection requests</h3>
          <p className="text-gray-600 mb-6">
            You're all caught up! New connection requests will appear here.
          </p>
          <Link
            to="/app/search"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-bold"
          >
            Find New Matches
          </Link>
        </div>
      )}
    </div>
  );
}
