import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type HomeStackParamList = {
  HomeMain: undefined;
  Sessions: undefined;
  ConnectionRequests: undefined;
  ContentLibrary: undefined;
  UploadContent: undefined;
  RateUser: { userId?: string; sessionId?: string };
  Settings: undefined;
  FAQ: undefined;
};

export type SearchStackParamList = {
  SearchMain: undefined;
  MatchDetail: { matchId: string };
};

export type MessagesStackParamList = {
  MessagesMain: undefined;
  Chat: { userId: string };
};

export type NotificationsStackParamList = {
  NotificationsMain: undefined;
};

export type ProfileStackParamList = {
  ProfileMain: undefined;
  EditProfile: undefined;
  Ratings: undefined;
};

export type TabParamList = {
  Home: NavigatorScreenParams<HomeStackParamList>;
  Search: NavigatorScreenParams<SearchStackParamList>;
  Messages: NavigatorScreenParams<MessagesStackParamList>;
  Notifications: NavigatorScreenParams<NotificationsStackParamList>;
  Profile: NavigatorScreenParams<ProfileStackParamList>;
};

export type DrawerParamList = {
  AppTabs: NavigatorScreenParams<TabParamList>;
  Sessions: undefined;
  ConnectionRequests: undefined;
  ContentLibrary: undefined;
  UploadContent: undefined;
  RateUser: { userId?: string, sessionId?: string };
  Settings: undefined;
  ReportUser: { userId: string };
  FAQ: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<DrawerParamList>;
};
