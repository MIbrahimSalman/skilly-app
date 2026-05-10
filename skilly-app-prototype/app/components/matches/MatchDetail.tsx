import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { ArrowLeft, Star, MapPin, Users, TrendingUp, Send, Loader2, CheckCircle2, Flag } from "lucide-react";
import { toast } from "sonner";
import { ScrollToTop } from "../ui/ScrollToTop";

export function MatchDetail() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);

  const handleCloseModal = () => {
    if (requestMessage.trim().length > 0 && !requestSent) {
      setShowDiscardDialog(true);
    } else {
      setShowRequestModal(false);
      setRequestMessage("");
    }
  };

  const confirmDiscard = () => {
    setShowDiscardDialog(false);
    setShowRequestModal(false);
    setRequestMessage("");
  };

  // Simulate connected status based on matchId (ID 2 is connected, others are not)
  const isConnected = matchId === "2";

  const userDetail = {
    id: 1,
    name: "Emma Rodriguez",
    avatar: "ER",
    location: "San Francisco, CA",
    rating: 4.9,
    totalExchanges: 23,
    memberSince: "November 2024",
    matchScore: 95,
    bio: "Passionate developer and designer with 5+ years of experience. Love teaching and helping others build amazing products. Always eager to learn new creative skills!",
    offeredSkills: [
      {
        title: "React Development",
        category: "Programming",
        proficiency: "Advanced",
        description: "Modern React with hooks, state management, and best practices",
      },
      {
        title: "UI/UX Design",
        category: "Creative",
        proficiency: "Advanced",
        description: "User interface design, prototyping, and design systems",
      },
    ],
    wantedSkills: [
      { title: "Python Programming", category: "Programming" },
      { title: "Data Analysis", category: "Programming" },
      { title: "Photography", category: "Creative" },
    ],
    reviews: [
      {
        id: 1,
        from: "John Smith",
        avatar: "JS",
        rating: 5,
        date: "1 week ago",
        comment: "Emma is an exceptional teacher! Her React lessons were clear, well-structured, and incredibly helpful. Highly recommend!",
      },
      {
        id: 2,
        from: "Maria Garcia",
        avatar: "MG",
        rating: 5,
        date: "2 weeks ago",
        comment: "Great experience learning UI design from Emma. Very patient and knowledgeable!",
      },
    ],
  };

  const handleSendRequest = () => {
    if (!requestMessage.trim() && requestMessage.length === 0) {
      toast.warning("Add a personal message", {
        description: "Including a message increases your chances of getting accepted!",
      });
      return;
    }

    setIsSending(true);
    toast.loading("Sending connection request...", { id: "send-request" });

    setTimeout(() => {
      setIsSending(false);
      setRequestSent(true);
      toast.success("Connection request sent!", {
        id: "send-request",
        description: `${userDetail.name} has been notified and will respond soon.`,
      });

      setTimeout(() => {
        setShowRequestModal(false);
        setRequestSent(false);
        setRequestMessage("");
      }, 2000);
    }, 1500);
  };

  return (
    <>
      <ScrollToTop />
      <div className="max-w-4xl mx-auto p-4 pb-20">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-4">
          <div className="h-24 bg-gradient-to-r from-purple-400 to-blue-500"></div>
          <div className="px-6 pb-6">
            <div className="flex items-start justify-between -mt-12 mb-4">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full border-4 border-white flex items-center justify-center text-white font-bold text-2xl">
                {userDetail.avatar}
              </div>
              <div className="flex gap-2 mt-14">
                {isConnected ? (
                  <div className="flex items-center gap-2 bg-green-100 text-green-800 px-6 py-2 rounded-lg border-2 border-green-600 font-bold">
                    <CheckCircle2 className="w-5 h-5" />
                    Already Connected
                  </div>
                ) : (
                  <button
                    onClick={() => setShowRequestModal(true)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    Connect
                  </button>
                )}
                <Link
                  to={`/app/report/${userDetail.id}`}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Flag className="w-5 h-5 text-gray-600" />
                </Link>
              </div>
            </div>

            <div className="mb-4">
              <h1 className="text-2xl font-semibold mb-1">{userDetail.name}</h1>
              <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {userDetail.location}
                </div>
                <div>Member since {userDetail.memberSince}</div>
              </div>
              <p className="text-gray-700">{userDetail.bio}</p>
            </div>

            <div className="flex gap-6 mb-4">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-yellow-500">
                  <Star className="w-5 h-5 fill-current" />
                  <span className="font-semibold">{userDetail.rating}</span>
                </div>
                <span className="text-sm text-gray-600">Rating</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Users className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold">{userDetail.totalExchanges}</span>
                </div>
                <span className="text-sm text-gray-600">Exchanges</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  <span className="font-semibold">{userDetail.matchScore}%</span>
                </div>
                <span className="text-sm text-gray-600">Match</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
          <h2 className="font-semibold mb-4">Skills Offered</h2>
          <div className="space-y-4">
            {userDetail.offeredSkills.map((skill, index) => (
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
          <h2 className="font-semibold mb-4">Skills Wanted</h2>
          <div className="flex flex-wrap gap-2">
            {userDetail.wantedSkills.map((skill, index) => (
              <div key={index} className="bg-gray-100 px-4 py-2 rounded-lg">
                <p className="font-medium text-sm">{skill.title}</p>
                <p className="text-xs text-gray-600">{skill.category}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold mb-4">Reviews ({userDetail.reviews.length})</h2>
          <div className="space-y-4">
            {userDetail.reviews.map((review) => (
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
                    <p className="text-sm text-gray-700">{review.comment}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showRequestModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal();
          }}
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            {requestSent ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Request Sent!</h3>
                <p className="text-gray-600">
                  {userDetail.name} will be notified and can accept or decline your request
                </p>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-semibold mb-2">Send Connection Request</h3>
                <p className="text-gray-600 mb-4">
                  Send a match request to <strong>{userDetail.name}</strong>. Including a personal message increases your acceptance chances!
                </p>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Introduction Message <span className="text-blue-600">(Recommended)</span>
                  </label>
                  <textarea
                    value={requestMessage}
                    onChange={(e) => {
                      if (e.target.value.length <= 500) {
                        setRequestMessage(e.target.value);
                      }
                    }}
                    rows={4}
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition-colors ${
                      requestMessage.length > 450
                        ? "border-yellow-500"
                        : requestMessage.length > 0
                        ? "border-green-500"
                        : "border-gray-300"
                    }`}
                    placeholder="Hi! I'd love to learn React from you and can teach you Python in return. I have 2 years of Python experience and am excited to exchange skills!"
                    disabled={isSending}
                  />
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-gray-600">
                      💡 Tip: Mention your experience and what you can offer
                    </p>
                    <p
                      className={`text-sm font-medium ${
                        requestMessage.length > 450
                          ? "text-yellow-600"
                          : requestMessage.length > 0
                          ? "text-green-600"
                          : "text-gray-500"
                      }`}
                    >
                      {requestMessage.length}/500
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleCloseModal}
                    disabled={isSending}
                    className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-all disabled:opacity-50 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSendRequest}
                    disabled={isSending}
                    className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-all disabled:opacity-50 flex items-center justify-center gap-2 font-bold shadow-md hover:shadow-lg"
                  >
                    {isSending ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        <span>Send Request</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Discard Changes Confirmation Dialog */}
      {showDiscardDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[60]">
          <div className="bg-white rounded-xl max-w-sm w-full p-6">
            <h3 className="text-xl font-bold mb-2">Discard changes?</h3>
            <p className="text-gray-600 mb-6">
              You have unsaved changes in your message. Are you sure you want to discard them?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDiscardDialog(false)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
              >
                Keep Editing
              </button>
              <button
                onClick={confirmDiscard}
                className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 font-bold"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
