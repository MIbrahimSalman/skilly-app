// Routes updated: 2026-05-02 17:56:00
import { createBrowserRouter } from "react-router";
import { AuthLayout } from "./components/layouts/AuthLayout";
import { MainLayout } from "./components/layouts/MainLayout";
import { Login } from "./components/auth/Login";
import { Register } from "./components/auth/Register";
import { ForgotPassword } from "./components/auth/ForgotPassword";
import { Home } from "./components/home/HomeNew";
import { Profile } from "./components/profile/Profile";
import { EditProfile } from "./components/profile/EditProfile";
import { Search } from "./components/search/Search";
import { MatchDetail } from "./components/matches/MatchDetail";
import { SessionSchedule } from "./components/sessions/SessionSchedule";
import { Messages } from "./components/messages/Messages";
import { Chat } from "./components/messages/Chat";
import { ContentLibrary } from "./components/content/ContentLibraryNew";
import { UploadContent } from "./components/content/UploadContent";
import { Ratings } from "./components/ratings/Ratings";
import { RateUser } from "./components/ratings/RateUser";
import { ReportUser } from "./components/report/ReportUser";
import { FAQ } from "./components/help/FAQ";
import { Settings } from "./components/settings/Settings";
import { Notifications } from "./components/notifications/Notifications";
import { ConnectionRequests } from "./components/requests/ConnectionRequests";
import { NotFound } from "./components/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: AuthLayout,
    children: [
      { index: true, Component: Login },
      { path: "register", Component: Register },
      { path: "forgot-password", Component: ForgotPassword },
    ],
  },
  {
    path: "/app",
    Component: MainLayout,
    children: [
      { index: true, Component: Home },
      { path: "profile", Component: Profile },
      { path: "profile/edit", Component: EditProfile },
      { path: "search", Component: Search },
      { path: "match/:matchId", Component: MatchDetail },
      { path: "sessions", Component: SessionSchedule },
      { path: "messages", Component: Messages },
      { path: "messages/:userId", Component: Chat },
      { path: "content", Component: ContentLibrary },
      { path: "content/upload", Component: UploadContent },
      { path: "ratings", Component: Ratings },
      { path: "rate/:userId", Component: RateUser },
      { path: "report/:userId", Component: ReportUser },
      { path: "notifications", Component: Notifications },
      { path: "requests", Component: ConnectionRequests },
      { path: "faq", Component: FAQ },
      { path: "settings", Component: Settings },
    ],
  },
  {
    path: "*",
    Component: NotFound,
  },
]);
