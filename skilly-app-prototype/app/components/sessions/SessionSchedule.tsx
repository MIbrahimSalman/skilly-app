import { useState } from "react";
import { Calendar, Clock, Video, CheckCircle, XCircle, Loader2, AlertCircle, Inbox, Info } from "lucide-react";
import { toast } from "sonner";
import { ScrollToTop } from "../ui/ScrollToTop";

export function SessionSchedule() {
  const [activeTab, setActiveTab] = useState<"upcoming" | "scheduled">("upcoming");
  const [showPendingProposals, setShowPendingProposals] = useState(false);
  const [showProposalModal, setShowProposalModal] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [proposalData, setProposalData] = useState({
    date: "",
    time: "",
    meetLink: "",
    sessionType: "trial",
  });
  const [isSending, setIsSending] = useState(false);
  const [showConflict, setShowConflict] = useState(false);
  const [suggestedSlots, setSuggestedSlots] = useState<Array<{date: string, time: string}>>([]);

  const confirmedMatches = [
    {
      id: 1,
      user: "Sarah Chen",
      avatar: "SC",
      skill: "Python Programming",
      status: "active",
    },
    {
      id: 2,
      user: "James Wilson",
      avatar: "JW",
      skill: "Guitar Basics",
      status: "active",
    },
  ];

  const upcomingSessions = [
    {
      id: 1,
      user: "Sarah Chen",
      avatar: "SC",
      skill: "Python Programming",
      date: "2026-04-28",
      time: "14:00",
      meetLink: "https://meet.google.com/abc-defg-hij",
      type: "trial",
      status: "confirmed",
    },
    {
      id: 2,
      user: "James Wilson",
      avatar: "JW",
      skill: "Guitar Basics",
      date: "2026-04-29",
      time: "16:30",
      meetLink: "https://meet.google.com/xyz-uvwx-rst",
      type: "full",
      status: "confirmed",
    },
  ];

  const pendingProposals = [
    {
      id: 3,
      user: "Emma Rodriguez",
      avatar: "ER",
      skill: "React Development",
      date: "2026-05-01",
      time: "10:00",
      meetLink: "https://meet.google.com/proposed-link",
      type: "trial",
      status: "pending",
      proposedBy: "them",
    },
  ];

  const handleProposeSession = () => {
    if (!proposalData.date) {
      toast.error("Date required", {
        description: "Please select a date for the session",
      });
      return;
    }

    if (!proposalData.time) {
      toast.error("Time required", {
        description: "Please select a time for the session",
      });
      return;
    }

    if (!proposalData.meetLink) {
      toast.error("Google Meet link required", {
        description: "Please provide a Google Meet link for the session",
      });
      return;
    }

    if (!proposalData.meetLink.includes("meet.google.com")) {
      toast.error("Invalid Google Meet link", {
        description: "Link must be from meet.google.com",
      });
      return;
    }

    const selectedDate = new Date(`${proposalData.date}T${proposalData.time}`);
    const now = new Date();
    if (selectedDate <= now) {
      toast.error("Invalid date/time", {
        description: "Session must be scheduled in the future",
      });
      return;
    }

    // Simulate conflict check (20% chance for demo)
    const hasConflict = Math.random() < 0.2;

    if (hasConflict) {
      // Generate 3 suggested alternative slots
      const baseDate = new Date(proposalData.date);
      const suggestions = [];

      for (let i = 0; i < 3; i++) {
        const newDate = new Date(baseDate);
        newDate.setDate(newDate.getDate() + (i + 1));
        const hours = [10, 14, 16, 18][Math.floor(Math.random() * 4)];
        suggestions.push({
          date: newDate.toISOString().split('T')[0],
          time: `${hours.toString().padStart(2, '0')}:00`
        });
      }

      setSuggestedSlots(suggestions);
      setShowConflict(true);
      toast.error("Scheduling conflict detected", {
        description: `${selectedMatch?.user} is not available at this time. See suggested alternatives.`,
      });
      return;
    }

    setIsSending(true);
    toast.loading("Sending session proposal...", { id: "propose-session" });

    setTimeout(() => {
      setIsSending(false);
      toast.success("Session proposed successfully!", {
        id: "propose-session",
        description: `${selectedMatch?.user} will be notified and can accept or suggest an alternative time.`,
      });
      setShowProposalModal(false);
      setProposalData({ date: "", time: "", meetLink: "", sessionType: "trial" });
    }, 1500);
  };

  const handleSelectSuggestedSlot = (slot: {date: string, time: string}) => {
    setProposalData({ ...proposalData, date: slot.date, time: slot.time });
    setShowConflict(false);
    toast.success("Alternative time selected", {
      description: "You can now send this proposal",
    });
  };

  const handleAcceptProposal = (proposalId: number) => {
    toast.loading("Accepting session...", { id: "accept-session" });
    setTimeout(() => {
      toast.success("Session confirmed!", {
        id: "accept-session",
        description: "You'll receive reminders 24h and 1h before the session.",
      });
    }, 1000);
  };

  const handleDeclineProposal = (proposalId: number) => {
    toast.loading("Declining session...", { id: "decline-session" });
    setTimeout(() => {
      toast.success("Session declined", {
        id: "decline-session",
        description: "The other user has been notified.",
      });
    }, 1000);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <>
      <ScrollToTop />
      <div className="max-w-4xl mx-auto p-4 pb-20">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Sessions</h1>

          {pendingProposals.length > 0 && (
            <button
              onClick={() => setShowPendingProposals(!showPendingProposals)}
              className="flex items-center gap-2 bg-yellow-100 text-yellow-800 px-4 py-2 rounded-lg hover:bg-yellow-200 transition-colors relative"
            >
              <Inbox className="w-5 h-5" />
              <span className="font-medium">Pending Proposals</span>
              <span className="bg-yellow-600 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {pendingProposals.length}
              </span>
            </button>
          )}
        </div>

        {showPendingProposals && pendingProposals.length > 0 && (
          <div className="mb-6">
            <div className="space-y-3">
              {pendingProposals.map((proposal) => (
                <div key={proposal.id} className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold flex-shrink-0">
                      {proposal.avatar}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-medium">{proposal.user}</h3>
                          <p className="text-sm text-gray-600">{proposal.skill}</p>
                        </div>
                        <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full font-bold">
                          {proposal.type === "trial" ? "Trial Session" : "Full Session"}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {formatDate(proposal.date)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {proposal.time}
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 mb-3">
                        {proposal.proposedBy === "them"
                          ? `${proposal.user} proposed this session time`
                          : "Waiting for response to your proposal"}
                      </p>
                      {proposal.proposedBy === "them" && (
                        <div className="flex gap-2 flex-wrap">
                          <button
                            onClick={() => handleAcceptProposal(proposal.id)}
                            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 active:bg-green-800 transition-all text-sm font-bold shadow-md hover:shadow-lg"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Accept
                          </button>
                          <button className="flex items-center gap-2 border-2 border-blue-300 text-blue-700 bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 active:bg-blue-200 transition-all text-sm font-medium">
                            Propose Alternative
                          </button>
                          <button
                            onClick={() => handleDeclineProposal(proposal.id)}
                            className="flex items-center gap-2 border-2 border-red-300 text-red-700 bg-red-50 px-4 py-2 rounded-lg hover:bg-red-100 active:bg-red-200 transition-all text-sm font-medium"
                          >
                            <XCircle className="w-4 h-4" />
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl border-2 border-gray-200 mb-4 overflow-hidden">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab("upcoming")}
              className={`flex-1 px-6 py-4 font-semibold transition-all relative ${
                activeTab === "upcoming"
                  ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Calendar className="w-5 h-5" />
                <span>Upcoming Sessions</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab("scheduled")}
              className={`flex-1 px-6 py-4 font-semibold transition-all relative ${
                activeTab === "scheduled"
                  ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Clock className="w-5 h-5" />
                <span>Schedule Meetings</span>
              </div>
            </button>
          </div>

          {/* Content Area */}
          <div className="p-4">
            {activeTab === "upcoming" ? (
              <>
                {upcomingSessions.length > 0 ? (
                  <div className="space-y-3">
                    {upcomingSessions.map((session) => (
                      <div key={session.id} className="bg-white rounded-xl border-2 border-gray-200 p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold flex-shrink-0">
                            {session.avatar}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h3 className="font-medium">{session.user}</h3>
                                <p className="text-sm text-gray-600">{session.skill}</p>
                              </div>
                              <span
                                className={`text-xs px-2 py-1 rounded-full font-bold ${
                                  session.type === "trial"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-green-100 text-green-700"
                                }`}
                              >
                                {session.type === "trial" ? "Trial Session" : "Full Session"}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {formatDate(session.date)}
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
                              className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                            >
                              <Video className="w-4 h-4" />
                              Join Google Meet
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-xl p-8 text-center">
                    <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-600">No upcoming sessions scheduled</p>
                  </div>
                )}

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-800">
                      <p className="font-medium mb-1">Session Reminders</p>
                      <p>You'll receive notifications 24 hours and 1 hour before each scheduled session</p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                {confirmedMatches.map((match) => (
                  <div
                    key={match.id}
                    className="bg-white rounded-xl border-2 border-gray-200 p-4 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
                        {match.avatar}
                      </div>
                      <div>
                        <h3 className="font-medium">{match.user}</h3>
                        <p className="text-sm text-gray-600">{match.skill}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedMatch(match);
                        setShowProposalModal(true);
                      }}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-bold shadow-md hover:shadow-lg"
                    >
                      Propose Session
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showProposalModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowProposalModal(false);
          }}
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-semibold mb-4">Propose Session with {selectedMatch?.user}</h3>

            <div className="space-y-4 mb-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800">
                  <strong>Tip:</strong> Choose a time that works for both of you and create a Google Meet link in advance.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session Type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setProposalData({ ...proposalData, sessionType: "trial" })}
                    disabled={isSending}
                    className={`px-4 py-3 border-2 rounded-lg transition-all relative group ${
                      proposalData.sessionType === "trial"
                        ? "border-blue-600 bg-blue-100 text-blue-900 shadow-md"
                        : "border-gray-300 hover:bg-gray-50 hover:border-gray-400"
                    }`}
                  >
                    <div className="flex items-center gap-1 justify-center">
                      <div className="font-bold">Trial Session</div>
                      <div className="relative">
                        <Info className="w-4 h-4 text-gray-400 cursor-help" />
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-gray-900 text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-lg">
                          A short introductory session to test compatibility before committing to regular exchanges
                          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900"></div>
                        </div>
                      </div>
                    </div>
                    <div className="text-xs">Try before committing</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setProposalData({ ...proposalData, sessionType: "full" })}
                    disabled={isSending}
                    className={`px-4 py-3 border-2 rounded-lg transition-all relative group ${
                      proposalData.sessionType === "full"
                        ? "border-blue-600 bg-blue-100 text-blue-900 shadow-md"
                        : "border-gray-300 hover:bg-gray-50 hover:border-gray-400"
                    }`}
                  >
                    <div className="flex items-center gap-1 justify-center">
                      <div className="font-bold">Full Session</div>
                      <div className="relative">
                        <Info className="w-4 h-4 text-gray-400 cursor-help" />
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-gray-900 text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-lg">
                          A regular skill exchange session where both parties teach and learn from each other
                          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900"></div>
                        </div>
                      </div>
                    </div>
                    <div className="text-xs">Regular exchange</div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={proposalData.date}
                  onChange={(e) => setProposalData({ ...proposalData, date: e.target.value })}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                    proposalData.date ? "border-green-500 bg-green-50" : "border-gray-300"
                  }`}
                  min={new Date().toISOString().split("T")[0]}
                  disabled={isSending}
                />
                {proposalData.date && (
                  <p className="mt-1 text-sm text-green-700 font-medium flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    Date selected: {new Date(proposalData.date).toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  value={proposalData.time}
                  onChange={(e) => setProposalData({ ...proposalData, time: e.target.value })}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                    proposalData.time ? "border-green-500 bg-green-50" : "border-gray-300"
                  }`}
                  disabled={isSending}
                />
                {proposalData.time && (
                  <p className="mt-1 text-sm text-green-700 font-medium flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    Time selected: {proposalData.time}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Google Meet Link <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  value={proposalData.meetLink}
                  onChange={(e) => setProposalData({ ...proposalData, meetLink: e.target.value })}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                    proposalData.meetLink && proposalData.meetLink.includes("meet.google.com")
                      ? "border-green-500 bg-green-50"
                      : proposalData.meetLink
                      ? "border-red-500 bg-red-50"
                      : "border-gray-300"
                  }`}
                  placeholder="https://meet.google.com/your-link"
                  disabled={isSending}
                />
                {proposalData.meetLink && proposalData.meetLink.includes("meet.google.com") && (
                  <p className="mt-1 text-sm text-green-700 font-medium flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    Valid Google Meet link
                  </p>
                )}
                {proposalData.meetLink && !proposalData.meetLink.includes("meet.google.com") && (
                  <p className="mt-1 text-sm text-red-700 font-medium flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    Must be a Google Meet link (meet.google.com)
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-600">
                  Create a meeting at <a href="https://meet.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">meet.google.com</a>
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowProposalModal(false);
                  setProposalData({ date: "", time: "", meetLink: "", sessionType: "trial" });
                }}
                disabled={isSending}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-all disabled:opacity-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleProposeSession}
                disabled={
                  isSending ||
                  !proposalData.date ||
                  !proposalData.time ||
                  !proposalData.meetLink ||
                  !proposalData.meetLink.includes("meet.google.com")
                }
                className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-bold shadow-md hover:shadow-lg"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Sending Proposal...</span>
                  </>
                ) : (
                  "Send Proposal"
                )}
              </button>
            </div>

            {!isSending && (!proposalData.date || !proposalData.time || !proposalData.meetLink) && (
              <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2">
                <p className="text-sm text-yellow-800">
                  <strong>Required:</strong> Please fill in all fields marked with *
                </p>
              </div>
            )}

            {showConflict && suggestedSlots.length > 0 && (
              <div className="mt-3 bg-red-50 border-2 border-red-300 rounded-lg p-4">
                <div className="flex items-start gap-2 mb-3">
                  <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-red-900 mb-1">Scheduling Conflict</h4>
                    <p className="text-sm text-red-800 mb-3">
                      {selectedMatch?.user} is not available at the selected time. Here are the next 3 available slots:
                    </p>
                    <div className="space-y-2">
                      {suggestedSlots.map((slot, index) => (
                        <button
                          key={index}
                          onClick={() => handleSelectSuggestedSlot(slot)}
                          className="w-full flex items-center justify-between bg-white border-2 border-red-200 px-4 py-3 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all text-left group"
                        >
                          <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-red-600 group-hover:text-green-600" />
                            <div>
                              <p className="font-medium text-gray-900">
                                {new Date(slot.date).toLocaleDateString("en-US", {
                                  weekday: "long",
                                  month: "short",
                                  day: "numeric",
                                })}
                              </p>
                              <p className="text-sm text-gray-600">at {slot.time}</p>
                            </div>
                          </div>
                          <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                            Select
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setShowConflict(false)}
                  className="text-sm text-red-700 hover:text-red-900 font-medium underline"
                >
                  Try a different time manually
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
