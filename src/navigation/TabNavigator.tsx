import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Home, Search, MessageSquare, Bell, User } from 'lucide-react-native';

import { 
  TabParamList, 
  HomeStackParamList, 
  SearchStackParamList, 
  MessagesStackParamList, 
  NotificationsStackParamList, 
  ProfileStackParamList 
} from '../types/navigation';

import { HomeScreen } from '../screens/home/HomeScreen';
import { SearchScreen } from '../screens/search/SearchScreen';
import { MatchDetailScreen } from '../screens/search/MatchDetailScreen';
import { MessagesScreen } from '../screens/messages/MessagesScreen';
import { ChatScreen } from '../screens/messages/ChatScreen';
import { NotificationsScreen } from '../screens/notifications/NotificationsScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { EditProfileScreen } from '../screens/profile/EditProfileScreen';
import { RatingsScreen } from '../screens/profile/RatingsScreen';
import { useBadges } from '../contexts/BadgeContext';

// Feature screens hosted here so the bottom tab bar remains visible
import { SessionScheduleScreen } from '../screens/sessions/SessionScheduleScreen';
import { ConnectionRequestsScreen } from '../screens/requests/ConnectionRequestsScreen';
import { ContentLibraryScreen } from '../screens/content/ContentLibraryScreen';
import { UploadContentScreen } from '../screens/content/UploadContentScreen';
import { RateUserScreen } from '../screens/ratings/RateUserScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { FAQScreen } from '../screens/help/FAQScreen';

const HomeStack = createNativeStackNavigator<HomeStackParamList>();
function HomeNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} />
      {/* Feature screens — hosted here so the bottom tab bar stays visible */}
      <HomeStack.Screen name="Sessions" component={SessionScheduleScreen} />
      <HomeStack.Screen name="ConnectionRequests" component={ConnectionRequestsScreen} />
      <HomeStack.Screen name="ContentLibrary" component={ContentLibraryScreen} />
      <HomeStack.Screen name="UploadContent" component={UploadContentScreen} />
      <HomeStack.Screen name="RateUser" component={RateUserScreen} />
      <HomeStack.Screen name="Settings" component={SettingsScreen} />
      <HomeStack.Screen name="FAQ" component={FAQScreen} />
    </HomeStack.Navigator>
  );
}

const SearchStack = createNativeStackNavigator<SearchStackParamList>();
function SearchNavigator() {
  return (
    <SearchStack.Navigator screenOptions={{ headerShown: false }}>
      <SearchStack.Screen name="SearchMain" component={SearchScreen} />
      <SearchStack.Screen name="MatchDetail" component={MatchDetailScreen} />
    </SearchStack.Navigator>
  );
}

const MessagesStack = createNativeStackNavigator<MessagesStackParamList>();
function MessagesNavigator() {
  return (
    <MessagesStack.Navigator screenOptions={{ headerShown: false }}>
      <MessagesStack.Screen name="MessagesMain" component={MessagesScreen} />
      <MessagesStack.Screen name="Chat" component={ChatScreen} />
    </MessagesStack.Navigator>
  );
}

const NotificationsStack = createNativeStackNavigator<NotificationsStackParamList>();
function NotificationsNavigator() {
  return (
    <NotificationsStack.Navigator screenOptions={{ headerShown: false }}>
      <NotificationsStack.Screen name="NotificationsMain" component={NotificationsScreen} />
    </NotificationsStack.Navigator>
  );
}

const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();
function ProfileNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={{ headerShown: false }}>
      <ProfileStack.Screen name="ProfileMain" component={ProfileScreen} />
      <ProfileStack.Screen name="EditProfile" component={EditProfileScreen} />
      <ProfileStack.Screen name="Ratings" component={RatingsScreen} />
    </ProfileStack.Navigator>
  );
}

const Tab = createBottomTabNavigator<TabParamList>();

export function TabNavigator() {
  const { unreadNotificationCount, unreadMessageCount } = useBadges();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#64748B',
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'Home') return <Home color={color} size={size} />;
          if (route.name === 'Search') return <Search color={color} size={size} />;
          if (route.name === 'Messages') return <MessageSquare color={color} size={size} />;
          if (route.name === 'Notifications') return <Bell color={color} size={size} />;
          if (route.name === 'Profile') return <User color={color} size={size} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeNavigator} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="Search" component={SearchNavigator} options={{ tabBarLabel: 'Search' }} />
      <Tab.Screen 
        name="Messages" 
        component={MessagesNavigator} 
        options={{ 
          tabBarLabel: 'Messages',
          tabBarBadge: unreadMessageCount > 0 ? unreadMessageCount : undefined,
          tabBarBadgeStyle: { backgroundColor: '#ef4444' }
        }} 
      />
      <Tab.Screen 
        name="Notifications" 
        component={NotificationsNavigator} 
        options={{ 
          tabBarLabel: 'Alerts',
          tabBarBadge: unreadNotificationCount > 0 ? unreadNotificationCount : undefined,
          tabBarBadgeStyle: { backgroundColor: '#ef4444' }
        }} 
      />
      <Tab.Screen name="Profile" component={ProfileNavigator} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}
