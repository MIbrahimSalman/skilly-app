import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, Send } from "lucide-react";
import { ScrollToTop } from "../ui/ScrollToTop";

export function Chat() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "them",
      text: "Hi! I'm excited to learn web development from you",
      timestamp: "10:30 AM",
    },
    {
      id: 2,
      sender: "me",
      text: "Great to hear! I'm looking forward to teaching you. When would you like to start?",
      timestamp: "10:32 AM",
    },
    {
      id: 3,
      sender: "them",
      text: "How about this Thursday at 2 PM?",
      timestamp: "10:35 AM",
    },
    {
      id: 4,
      sender: "me",
      text: "Perfect! I'll send you a Google Meet link",
      timestamp: "10:36 AM",
    },
    {
      id: 5,
      sender: "them",
      text: "Great! See you at 2 PM tomorrow",
      timestamp: "10:40 AM",
    },
  ]);

  const user = {
    name: "Sarah Chen",
    avatar: "SC",
    online: true,
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (message.trim()) {
      const newMessage = {
        id: messages.length + 1,
        sender: "me" as const,
        text: message,
        timestamp: new Date().toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }),
      };
      setMessages([...messages, newMessage]);
      setMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <ScrollToTop />
      <div className="border-b border-gray-200 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-6 h-6" />
        </button>

        <div className="relative flex-shrink-0">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
            {user.avatar}
          </div>
          {user.online && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
          )}
        </div>

        <div className="flex-1">
          <h2 className="font-medium">{user.name}</h2>
          <p className="text-xs text-gray-500">{user.online ? "Online" : "Offline"}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-xs lg:max-w-md`}>
              <div
                className={`rounded-2xl px-4 py-2 ${
                  msg.sender === "me"
                    ? "bg-blue-600 text-white rounded-br-sm"
                    : "bg-gray-100 text-gray-900 rounded-bl-sm"
                }`}
              >
                <p className="text-sm">{msg.text}</p>
              </div>
              <p
                className={`text-xs text-gray-500 mt-1 ${
                  msg.sender === "me" ? "text-right" : "text-left"
                }`}
              >
                {msg.timestamp}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-gray-200 p-4 bg-white safe-area-inset-bottom">
        <div className="flex items-end gap-2">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Type a message..."
            rows={1}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none max-h-32"
            style={{ minHeight: "48px" }}
          />
          <button
            onClick={handleSend}
            disabled={!message.trim()}
            className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        
      </div>
    </div>
  );
}
