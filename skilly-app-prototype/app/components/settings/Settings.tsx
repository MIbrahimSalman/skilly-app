import { useState } from "react";
import { useNavigate } from "react-router";
import { Bell, Lock, Globe, Moon, Sun, ChevronRight, Trash2, AlertTriangle, Type, Languages, Plus, Minus } from "lucide-react";
import { toast } from "sonner";
import { ScrollToTop } from "../ui/ScrollToTop";
import { useTheme } from "../../contexts/ThemeContext";

export function Settings() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  const [notifications, setNotifications] = useState({
    matchRequests: true,
    newMessages: true,
    sessionReminders: true,
    contentUploaded: true,
    ratings: true,
  });

  const [emailPreferences, setEmailPreferences] = useState({
    weeklyDigest: true,
    marketing: false,
  });

  const [fontSize, setFontSize] = useState<"small" | "medium" | "large">("medium");
  const [selectedLanguage, setSelectedLanguage] = useState("English");

  const languages = ["English", "Spanish", "French", "German", "Portuguese", "Chinese", "Japanese", "Arabic"];

  const handleToggle = (category: "notifications" | "email", key: string) => {
    if (category === "notifications") {
      const newState = !notifications[key as keyof typeof notifications];
      setNotifications((prev) => ({ ...prev, [key]: newState }));

      const labels: Record<string, string> = {
        matchRequests: "Match Requests",
        newMessages: "New Messages",
        sessionReminders: "Session Reminders",
        contentUploaded: "Content Uploaded",
        ratings: "Ratings & Reviews",
      };

      toast.success(newState ? "Notifications enabled" : "Notifications disabled", {
        description: `${labels[key]} notifications ${newState ? "on" : "off"}`,
      });
    } else {
      const newState = !emailPreferences[key as keyof typeof emailPreferences];
      setEmailPreferences((prev) => ({ ...prev, [key]: newState }));

      toast.success(newState ? "Email enabled" : "Email disabled", {
        description: `${key === 'weeklyDigest' ? 'Weekly Digest' : 'Marketing Emails'} ${newState ? 'on' : 'off'}`,
      });
    }
  };

  const handleFontSizeChange = (size: "small" | "medium" | "large") => {
    setFontSize(size);
    const sizeLabels = { small: "Small", medium: "Medium", large: "Large" };
    toast.success("Font size updated", {
      description: `Font size set to ${sizeLabels[size]}`,
    });
  };

  const handleLanguageChange = (language: string) => {
    setSelectedLanguage(language);
    toast.success("Language updated", {
      description: `App language set to ${language}`,
    });
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmText !== "DELETE") {
      toast.error("Confirmation required", {
        description: 'Please type "DELETE" to confirm account deletion',
      });
      return;
    }

    toast.loading("Deleting account...", { id: "delete-account" });
    setTimeout(() => {
      toast.success("Account deleted", {
        id: "delete-account",
        description: "Your account and all data have been permanently deleted",
      });
      setTimeout(() => {
        navigate("/");
      }, 1500);
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <ScrollToTop />
      <h1 className="text-2xl font-semibold mb-6">Settings</h1>

      <div className="space-y-4">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-gray-600" />
              <h2 className="font-semibold">Notifications</h2>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            <div className="px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-medium">Match Requests</p>
                <p className="text-sm text-gray-600">Get notified when someone wants to connect</p>
              </div>
              <button
                onClick={() => handleToggle("notifications", "matchRequests")}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  notifications.matchRequests ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    notifications.matchRequests ? "translate-x-6" : ""
                  }`}
                />
              </button>
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-medium">New Messages</p>
                <p className="text-sm text-gray-600">Get notified about new chat messages</p>
              </div>
              <button
                onClick={() => handleToggle("notifications", "newMessages")}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  notifications.newMessages ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    notifications.newMessages ? "translate-x-6" : ""
                  }`}
                />
              </button>
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-medium">Session Reminders</p>
                <p className="text-sm text-gray-600">Reminders 24h and 1h before sessions</p>
              </div>
              <button
                onClick={() => handleToggle("notifications", "sessionReminders")}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  notifications.sessionReminders ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    notifications.sessionReminders ? "translate-x-6" : ""
                  }`}
                />
              </button>
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-medium">Content Uploaded</p>
                <p className="text-sm text-gray-600">When teachers upload new content for you</p>
              </div>
              <button
                onClick={() => handleToggle("notifications", "contentUploaded")}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  notifications.contentUploaded ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    notifications.contentUploaded ? "translate-x-6" : ""
                  }`}
                />
              </button>
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-medium">Ratings & Reviews</p>
                <p className="text-sm text-gray-600">When someone rates your teaching</p>
              </div>
              <button
                onClick={() => handleToggle("notifications", "ratings")}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  notifications.ratings ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    notifications.ratings ? "translate-x-6" : ""
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-gray-600" />
              <h2 className="font-semibold">Email Preferences</h2>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            <div className="px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-medium">Weekly Digest</p>
                <p className="text-sm text-gray-600">Summary of your activity and matches</p>
              </div>
              <button
                onClick={() => handleToggle("email", "weeklyDigest")}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  emailPreferences.weeklyDigest ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    emailPreferences.weeklyDigest ? "translate-x-6" : ""
                  }`}
                />
              </button>
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-medium">Marketing Emails</p>
                <p className="text-sm text-gray-600">Updates, tips, and platform news</p>
              </div>
              <button
                onClick={() => handleToggle("email", "marketing")}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  emailPreferences.marketing ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    emailPreferences.marketing ? "translate-x-6" : ""
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              {theme === "dark" ? <Moon className="w-5 h-5 text-gray-600" /> : <Sun className="w-5 h-5 text-gray-600" />}
              <h2 className="font-semibold">Appearance</h2>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            <div className="px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-medium">Dark Mode</p>
                <p className="text-sm text-gray-600">Switch between light and dark theme</p>
              </div>
              <button
                onClick={() => {
                  toggleTheme();
                  toast.success(theme === "light" ? "Dark mode enabled" : "Light mode enabled", {
                    description: `Theme switched to ${theme === "light" ? "dark" : "light"} mode`,
                  });
                }}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  theme === "dark" ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform flex items-center justify-center ${
                    theme === "dark" ? "translate-x-6" : ""
                  }`}
                >
                  {theme === "dark" ? <Moon className="w-3 h-3 text-blue-600" /> : <Sun className="w-3 h-3 text-gray-600" />}
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <Type className="w-5 h-5 text-gray-600" />
              <h2 className="font-semibold">Accessibility</h2>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            <div className="px-6 py-4">
              <div className="mb-3">
                <p className="font-medium mb-1">Font Size</p>
                <p className="text-sm text-gray-600 mb-3">Adjust text size for better readability</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleFontSizeChange("small")}
                  className={`flex-1 px-4 py-3 border-2 rounded-lg transition-all font-medium ${
                    fontSize === "small"
                      ? "border-blue-600 bg-blue-50 text-blue-900 shadow-md"
                      : "border-gray-300 hover:bg-gray-50 hover:border-gray-400"
                  }`}
                >
                  <Minus className="w-4 h-4 mx-auto mb-1" />
                  <div className="text-xs">Small</div>
                </button>
                <button
                  onClick={() => handleFontSizeChange("medium")}
                  className={`flex-1 px-4 py-3 border-2 rounded-lg transition-all font-medium ${
                    fontSize === "medium"
                      ? "border-blue-600 bg-blue-50 text-blue-900 shadow-md"
                      : "border-gray-300 hover:bg-gray-50 hover:border-gray-400"
                  }`}
                >
                  <Type className="w-4 h-4 mx-auto mb-1" />
                  <div className="text-xs">Medium</div>
                </button>
                <button
                  onClick={() => handleFontSizeChange("large")}
                  className={`flex-1 px-4 py-3 border-2 rounded-lg transition-all font-medium ${
                    fontSize === "large"
                      ? "border-blue-600 bg-blue-50 text-blue-900 shadow-md"
                      : "border-gray-300 hover:bg-gray-50 hover:border-gray-400"
                  }`}
                >
                  <Plus className="w-4 h-4 mx-auto mb-1" />
                  <div className="text-xs">Large</div>
                </button>
              </div>
            </div>

            <div className="px-6 py-4">
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-1">
                  <Languages className="w-5 h-5 text-gray-600" />
                  <p className="font-medium">Language</p>
                </div>
                <p className="text-sm text-gray-600 mb-3">Select your preferred language</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {languages.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => handleLanguageChange(lang)}
                    className={`px-4 py-2 border-2 rounded-lg transition-all text-sm font-medium ${
                      selectedLanguage === lang
                        ? "border-blue-600 bg-blue-50 text-blue-900 shadow-md"
                        : "border-gray-300 hover:bg-gray-50 hover:border-gray-400"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-gray-600" />
              <h2 className="font-semibold">Security & Privacy</h2>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            <button className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div className="text-left">
                <p className="font-medium">Change Password</p>
                <p className="text-sm text-gray-600">Update your account password</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
            <button className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div className="text-left">
                <p className="font-medium">Privacy Settings</p>
                <p className="text-sm text-gray-600">Control who can see your profile</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
            <button className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div className="text-left">
                <p className="font-medium">Blocked Users</p>
                <p className="text-sm text-gray-600">Manage your blocked users list</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <button className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
            <div className="text-left">
              <p className="font-medium">Terms of Service</p>
              <p className="text-sm text-gray-600">Read our terms and conditions</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
          <button className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors border-t border-gray-200">
            <div className="text-left">
              <p className="font-medium">Privacy Policy</p>
              <p className="text-sm text-gray-600">How we handle your data</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="bg-white rounded-xl border-2 border-red-300 overflow-hidden">
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-red-50 active:bg-red-100 transition-all"
          >
            <div className="text-left">
              <p className="font-bold text-red-600">Delete Account</p>
              <p className="text-sm text-gray-600">Permanently delete your account and all data</p>
            </div>
            <Trash2 className="w-5 h-5 text-red-600" />
          </button>
        </div>

        <div className="text-center text-sm text-gray-500 pt-4">
          Skilly v1.0.0
        </div>
      </div>

      {showDeleteConfirm && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowDeleteConfirm(false);
              setDeleteConfirmText("");
            }
          }}
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-red-600">Delete Account</h3>
                <p className="text-sm text-gray-600">This action is permanent</p>
              </div>
            </div>

            <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-red-900 font-semibold mb-2">Warning:</p>
              <ul className="text-sm text-red-800 space-y-1 list-disc list-inside">
                <li>All your profile data will be deleted</li>
                <li>All your matches will be removed</li>
                <li>All your messages will be deleted</li>
                <li>All your uploaded content will be removed</li>
                <li>This action cannot be undone</li>
              </ul>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type <strong className="text-red-600">DELETE</strong> to confirm
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                  deleteConfirmText === "DELETE"
                    ? "border-red-500 bg-red-50 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
                placeholder="Type DELETE here"
              />
              {deleteConfirmText && deleteConfirmText !== "DELETE" && (
                <p className="mt-2 text-sm text-red-600 font-medium">
                  Please type exactly: DELETE (in capital letters)
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteConfirmText("");
                }}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-all font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== "DELETE"}
                className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 active:bg-red-800 transition-all font-bold shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
