import { Link } from "react-router";
import { MessageCircle } from "lucide-react";
import { ScrollToTop } from "../ui/ScrollToTop";

export function Messages() {
  const conversations = [
    {
      id: 1,
      user: "Sarah Chen",
      avatar: "SC",
      lastMessage: "Great! See you at 2 PM tomorrow",
      timestamp: "5m ago",
      unread: 2,
      online: true,
    },
    {
      id: 2,
      user: "James Wilson",
      avatar: "JW",
      lastMessage: "Thanks for the session today!",
      timestamp: "1h ago",
      unread: 0,
      online: false,
    },
    {
      id: 3,
      user: "Emma Rodriguez",
      avatar: "ER",
      lastMessage: "Looking forward to our first trial session",
      timestamp: "3h ago",
      unread: 1,
      online: true,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <ScrollToTop />
      <h1 className="text-2xl font-semibold mb-6">Messages</h1>

      {conversations.length > 0 ? (
        <div className="space-y-2">
          {conversations.map((conversation) => (
            <Link
              key={conversation.id}
              to={`/app/messages/${conversation.id}`}
              className="block bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3">
                <div className="relative flex-shrink-0">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                    {conversation.avatar}
                  </div>
                  {conversation.online && (
                    <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-medium">{conversation.user}</h3>
                    <span className="text-xs text-gray-500">{conversation.timestamp}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p
                      className={`text-sm truncate ${
                        conversation.unread > 0 ? "font-medium text-gray-900" : "text-gray-600"
                      }`}
                    >
                      {conversation.lastMessage}
                    </p>
                    {conversation.unread > 0 && (
                      <span className="ml-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full flex-shrink-0">
                        {conversation.unread}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No messages yet</h3>
          <p className="text-gray-600 mb-6">
            Start a conversation with your matched partners
          </p>
          <Link
            to="/app"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            View Matches
          </Link>
        </div>
      )}
    </div>
  );
}
