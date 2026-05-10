import { useState } from "react";
import { Clock, BookOpen, UserPlus, Calendar as CalendarIcon } from "lucide-react";
import { ScrollToTop } from "../ui/ScrollToTop";

export function Notifications() {
  const [activeTab, setActiveTab] = useState<"all" | "requests" | "reminders" | "content">("all");

  const connectionRequests = [
    {
      id: 1,
      type: "request" as const,
      user: "David Chen",
      avatar: "DC",
      message: "Wants to connect",
      skill: "Photography",
      time: "2 hours ago",
    },
    {
      id: 2,
      type: "request" as const,
      user: "Maria Garcia",
      avatar: "MG",
      message: "Sent you a connection request",
      skill: "Data Science",
      time: "5 hours ago",
    },
  ];

  const meetingReminders = [
    {
      id: 1,
      title: "Python Programming Session",
      teacher: "Sarah Chen",
      avatar: "SC",
      time: "Meeting in 1 hour",
      details: "May 2, 2026 at 2:00 PM",
    },
    {
      id: 2,
      title: "Guitar Basics Lesson",
      teacher: "Mike Johnson",
      avatar: "MJ",
      time: "Meeting in 3 hours",
      details: "May 2, 2026 at 4:00 PM",
    },
  ];

  const contentNotifications = [
    {
      id: 1,
      teacher: "Emma Rodriguez",
      avatar: "ER",
      contentTitle: "React Hooks Tutorial - Part 3",
      contentType: "Video",
      uploadedTime: "30 minutes ago",
    },
    {
      id: 2,
      teacher: "James Wilson",
      avatar: "JW",
      contentTitle: "Advanced CSS Grid Layout Guide",
      contentType: "PDF",
      uploadedTime: "2 hours ago",
    },
  ];

  const totalNotifications = connectionRequests.length + meetingReminders.length + contentNotifications.length;

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <ScrollToTop />
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-1">Notifications</h1>
        <p className="text-gray-600">{totalNotifications} notification{totalNotifications !== 1 ? 's' : ''}</p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl border-2 border-gray-200 mb-4 overflow-hidden">
        <div className="flex border-b border-gray-200 overflow-x-auto">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-4 py-3 font-medium transition-all whitespace-nowrap ${
              activeTab === "all"
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            All
            {totalNotifications > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {totalNotifications}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("requests")}
            className={`px-4 py-3 font-medium transition-all whitespace-nowrap ${
              activeTab === "requests"
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            Requests
            {connectionRequests.length > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {connectionRequests.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("reminders")}
            className={`px-4 py-3 font-medium transition-all whitespace-nowrap ${
              activeTab === "reminders"
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            Reminders
            {meetingReminders.length > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {meetingReminders.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("content")}
            className={`px-4 py-3 font-medium transition-all whitespace-nowrap ${
              activeTab === "content"
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            New Content
            {contentNotifications.length > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {contentNotifications.length}
              </span>
            )}
          </button>
        </div>

        {/* Content Area */}
        <div className="p-4">
          {activeTab === "all" && (
            <div className="space-y-6">
              {/* Requests Section */}
              {connectionRequests.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <UserPlus className="w-5 h-5 text-blue-600" />
                    <h3 className="font-bold text-gray-900">Connection Requests</h3>
                    <span className="text-sm text-gray-600">({connectionRequests.length})</span>
                  </div>
                  <div className="space-y-3">
                    {connectionRequests.map((request) => (
                      <div key={request.id} className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                            {request.avatar}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900 mb-1">{request.user}</h4>
                            <p className="text-sm text-gray-700 mb-1">{request.message}</p>
                            <p className="text-sm text-gray-600">Offers: {request.skill}</p>
                            <p className="text-xs text-gray-500 mt-2">{request.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reminders Section */}
              {meetingReminders.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-5 h-5 text-yellow-600" />
                    <h3 className="font-bold text-gray-900">Meeting Reminders</h3>
                    <span className="text-sm text-gray-600">({meetingReminders.length})</span>
                  </div>
                  <div className="space-y-3">
                    {meetingReminders.map((reminder) => (
                      <div key={reminder.id} className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                            {reminder.avatar}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900 mb-1">{reminder.title}</h4>
                            <p className="text-sm text-gray-700 mb-1">with {reminder.teacher}</p>
                            <p className="text-sm font-bold text-yellow-700">{reminder.time}</p>
                            <p className="text-xs text-gray-600">{reminder.details}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Content Section */}
              {contentNotifications.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen className="w-5 h-5 text-green-600" />
                    <h3 className="font-bold text-gray-900">New Content</h3>
                    <span className="text-sm text-gray-600">({contentNotifications.length})</span>
                  </div>
                  <div className="space-y-3">
                    {contentNotifications.map((content) => (
                      <div key={content.id} className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                            {content.avatar}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900 mb-1">{content.contentTitle}</h4>
                            <p className="text-sm text-gray-700 mb-1">by {content.teacher}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-xs px-2 py-1 bg-green-600 text-white rounded-full font-medium">
                                {content.contentType}
                              </span>
                              <span className="text-xs text-gray-600">{content.uploadedTime}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {connectionRequests.length === 0 && meetingReminders.length === 0 && contentNotifications.length === 0 && (
                <div className="text-center py-12">
                  <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
                  <p className="text-gray-600">You're all caught up!</p>
                </div>
              )}
            </div>
          )}

          {activeTab === "requests" && (
            connectionRequests.length > 0 ? (
              <div className="space-y-3">
                {connectionRequests.map((request) => (
                  <div key={request.id} className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                        {request.avatar}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 mb-1">{request.user}</h4>
                        <p className="text-sm text-gray-700 mb-1">{request.message}</p>
                        <p className="text-sm text-gray-600">Offers: {request.skill}</p>
                        <p className="text-xs text-gray-500 mt-2">{request.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <UserPlus className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No connection requests</h3>
                <p className="text-gray-600">New requests will appear here</p>
              </div>
            )
          )}

          {activeTab === "reminders" && (
            meetingReminders.length > 0 ? (
              <div className="space-y-3">
                {meetingReminders.map((reminder) => (
                  <div
                    key={reminder.id}
                    className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                        {reminder.avatar}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 mb-1">{reminder.title}</h3>
                        <p className="text-sm text-gray-700 mb-1">with {reminder.teacher}</p>
                        <p className="text-sm font-bold text-yellow-700">{reminder.time}</p>
                        <p className="text-xs text-gray-600">{reminder.details}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming meetings</h3>
                <p className="text-gray-600">
                  Meeting reminders will appear here when you have scheduled sessions
                </p>
              </div>
            )
          )}

          {activeTab === "content" && (
            contentNotifications.length > 0 ? (
              <div className="space-y-3">
                {contentNotifications.map((content) => (
                  <div
                    key={content.id}
                    className="bg-green-50 border-2 border-green-200 rounded-xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                        {content.avatar}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 mb-1">{content.contentTitle}</h3>
                        <p className="text-sm text-gray-700 mb-1">by {content.teacher}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-2 py-1 bg-green-600 text-white rounded-full font-medium">
                            {content.contentType}
                          </span>
                          <span className="text-xs text-gray-600">{content.uploadedTime}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No new content</h3>
                <p className="text-gray-600">
                  Your teachers haven't uploaded any new content yet
                </p>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
