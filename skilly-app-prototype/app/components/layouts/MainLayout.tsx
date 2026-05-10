import { Outlet, Link, useLocation, useNavigate } from "react-router";
import { Home, Search, MessageCircle, Bell, User, HelpCircle, ArrowLeft, Menu } from "lucide-react";
import { useState, useEffect } from "react";
import { DrawerNav } from "./DrawerNav";

export function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [unreadMessages, setUnreadMessages] = useState(3);
  const [connectionRequests, setConnectionRequests] = useState(2);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const getBackNavigation = () => {
    const path = location.pathname;

    if (path === "/app") return null;
    if (path.startsWith("/app/profile/edit")) return { path: "/app/profile", label: "Profile" };
    if (path.startsWith("/app/match/")) return { path: "/app/search", label: "Search" };
    if (path.startsWith("/app/messages/")) return { path: "/app/messages", label: "Messages" };
    if (path.startsWith("/app/rate/")) return { path: "/app/ratings", label: "Ratings" };
    if (path.startsWith("/app/report/")) return { path: "/app", label: "Home" };
    if (path.startsWith("/app/content/upload")) return { path: "/app/content", label: "Content" };
    if (path.startsWith("/app/profile")) return { path: "/app", label: "Home" };
    if (path.startsWith("/app/search")) return { path: "/app", label: "Home" };
    if (path.startsWith("/app/sessions")) return { path: "/app", label: "Home" };
    if (path.startsWith("/app/ratings")) return { path: "/app", label: "Home" };
    if (path.startsWith("/app/content")) return { path: "/app", label: "Home" };
    if (path.startsWith("/app/notifications")) return { path: "/app", label: "Home" };
    if (path.startsWith("/app/faq")) return { path: "/app", label: "Home" };
    if (path.startsWith("/app/settings")) return { path: "/app", label: "Home" };

    return { path: "/app", label: "Home" };
  };

  const backNav = getBackNavigation();

  const totalNotifications = connectionRequests + unreadMessages;

  const navItems = [
    { path: "/app", icon: Home, label: "Home" },
    { path: "/app/search", icon: Search, label: "Search" },
    { path: "/app/messages", icon: MessageCircle, label: "Messages", badge: unreadMessages },
    { path: "/app/notifications", icon: Bell, label: "Notifications", badge: totalNotifications },
    { path: "/app/profile", icon: User, label: "Profile" },
  ];

  const isActive = (path: string) => {
    if (path === "/app") {
      return location.pathname === "/app";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <DrawerNav isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />

      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between relative">
        <div className="flex items-center gap-2">
          {backNav ? (
            <button
              onClick={() => navigate(backNav.path)}
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 active:text-blue-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Back to {backNav.label}</span>
            </button>
          ) : (
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="text-gray-600 hover:text-blue-600 active:text-blue-700 transition-colors p-1 hover:bg-blue-50 rounded-lg"
            >
              <Menu className="w-6 h-6" />
            </button>
          )}
        </div>

        <h1 className="absolute left-1/2 -translate-x-1/2 text-xl font-bold text-blue-600">
          Skilly
        </h1>

        <div className="flex items-center gap-4">
          <Link
            to="/app/faq"
            className="text-gray-600 hover:text-blue-600 transition-colors"
            title="Help & FAQ"
          >
            <HelpCircle className="w-5 h-5" />
          </Link>
        </div>
      </header>

      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>

      <nav className="bg-white border-t border-gray-200 px-2 py-2 safe-area-inset-bottom">
        <div className="flex items-center justify-around max-w-md mx-auto">
          {navItems.map((item) => {
            const active = isActive(item.path);
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center gap-1 px-3 py-2 transition-colors relative ${
                  active ? "text-blue-600" : "text-gray-600 hover:text-blue-600"
                }`}
              >
                <div className="relative">
                  <Icon className={`w-6 h-6 ${active ? "fill-current" : ""}`} />
                  {item.badge && item.badge > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className={`text-xs ${active ? "font-bold" : ""}`}>{item.label}</span>
                {active && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-blue-600 rounded-t-full"></div>
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
