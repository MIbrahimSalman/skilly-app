import { Link, useNavigate } from "react-router";
import { X, Calendar, Star, Settings, HelpCircle, LogOut, User, UserPlus, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

interface DrawerNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DrawerNav({ isOpen, onClose }: DrawerNavProps) {
  const navigate = useNavigate();
  const [showSignOutDialog, setShowSignOutDialog] = useState(false);

  const handleSignOut = () => {
    setShowSignOutDialog(false);
    onClose();
    toast.loading("Signing out...", { id: "sign-out" });
    setTimeout(() => {
      toast.success("Signed out successfully", { id: "sign-out" });
      navigate("/");
    }, 1000);
  };

  const menuItems = [
    { path: "/app/requests", icon: UserPlus, label: "Connection Requests", badge: 3 },
    { path: "/app/sessions", icon: Calendar, label: "My Sessions" },
    { path: "/app/settings", icon: Settings, label: "Settings" },
    { path: "/app/faq", icon: HelpCircle, label: "Help & Support" },
  ];

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-white shadow-2xl z-50 transform transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header with Close Button */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-blue-600">Skilly</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          {/* Profile Summary */}
          <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-6">
            <Link
              to="/app/profile"
              onClick={onClose}
              className="block"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-blue-600" />
                </div>
                <div className="flex-1 text-white">
                  <h3 className="font-bold text-lg">Alex Johnson</h3>
                  <p className="text-blue-100 text-sm">View Profile</p>
                </div>
              </div>
            </Link>

            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 text-center border border-white/20">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Star className="w-4 h-4 fill-yellow-300 text-yellow-300" />
                  <div className="text-lg font-bold text-white">4.8</div>
                </div>
                <div className="text-xs text-blue-100">Rating</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 text-center border border-white/20">
                <div className="text-lg font-bold text-white">5</div>
                <div className="text-xs text-blue-100">Active</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 text-center border border-white/20">
                <div className="text-lg font-bold text-white">18</div>
                <div className="text-xs text-blue-100">Total</div>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 overflow-y-auto py-4">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-blue-50 transition-colors group"
                >
                  <Icon className="w-5 h-5 text-gray-600 group-hover:text-blue-600" />
                  <span className="flex-1 font-medium text-gray-700 group-hover:text-blue-600">
                    {item.label}
                  </span>
                  {item.badge && item.badge > 0 && (
                    <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Sign Out Button */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={() => setShowSignOutDialog(true)}
              className="flex items-center gap-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
            >
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sign Out Confirmation Dialog */}
      {showSignOutDialog && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSignOutDialog(false);
          }}
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Sign Out?</h3>
                <p className="text-sm text-gray-600">You'll need to sign in again</p>
              </div>
            </div>

            <p className="text-gray-700 mb-6">
              Are you sure you want to sign out of your account?
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSignOutDialog(false)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-all font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSignOut}
                className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 active:bg-red-800 transition-all font-bold flex items-center justify-center gap-2"
              >
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
