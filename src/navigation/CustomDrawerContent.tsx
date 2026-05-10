import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { DrawerContentComponentProps } from '@react-navigation/drawer';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  X, User, Star, LogOut, AlertTriangle, 
  UserPlus, Calendar, Settings, HelpCircle, 
  Library, Upload, Flag, Home
} from 'lucide-react-native';
import { useAuth } from '../contexts/AuthContext';
import Toast from 'react-native-toast-message';

export function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { user, signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const [showSignOutDialog, setShowSignOutDialog] = useState(false);

  const handleSignOut = () => {
    setShowSignOutDialog(false);
    props.navigation.closeDrawer();
    Toast.show({ type: 'info', text1: 'Signing out...' });
    setTimeout(() => {
      signOut();
      Toast.show({ type: 'success', text1: 'Signed out successfully' });
    }, 1000);
  };

  const menuItems = [
    { route: 'AppTabs', icon: Home, label: 'Home' },
    { route: 'ConnectionRequests', icon: UserPlus, label: 'Connection Requests', badge: 5 },
    { route: 'Sessions', icon: Calendar, label: 'My Sessions', badge: 2 },
    { route: 'ContentLibrary', icon: Library, label: 'Content Library' },
    { route: 'UploadContent', icon: Upload, label: 'Upload Content' },
    { route: 'RateUser', icon: Star, label: 'Rate User' },
    { route: 'Settings', icon: Settings, label: 'Settings' },
    { route: 'ReportUser', icon: Flag, label: 'Report User' },
    { route: 'FAQ', icon: HelpCircle, label: 'Help & FAQ' },
  ];

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      {/* Header with Close Button */}
      <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
        <Text className="text-xl font-bold text-blue-600">Skilly</Text>
        <TouchableOpacity
          onPress={() => props.navigation.closeDrawer()}
          className="p-2 rounded-lg active:bg-gray-100"
        >
          <X color="#4b5563" size={24} />
        </TouchableOpacity>
      </View>

      {/* Profile Summary */}
      <LinearGradient
        colors={['#2563EB', '#9333EA']} // blue-600 to purple-600
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="p-6"
      >
        <TouchableOpacity
          onPress={() => props.navigation.navigate('AppTabs', { screen: 'Profile' })}
          className="flex-row items-center mb-4"
        >
          <View className="w-16 h-16 bg-white rounded-full items-center justify-center mr-4">
            <User color="#2563EB" size={32} />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-lg text-white">{user?.username || 'Alex Johnson'}</Text>
            <Text className="text-blue-100 text-sm">View Profile</Text>
          </View>
        </TouchableOpacity>

        <View className="flex-row justify-between mt-2">
          <View className="bg-white/10 rounded-lg p-3 items-center flex-1 mr-2 border border-white/20">
            <View className="flex-row items-center justify-center mb-1">
              <Star color="#fde047" fill="#fde047" size={16} />
              <Text className="text-lg font-bold text-white ml-1">4.8</Text>
            </View>
            <Text className="text-xs text-blue-100">Rating</Text>
          </View>
          <View className="bg-white/10 rounded-lg p-3 items-center flex-1 mr-2 border border-white/20">
            <Text className="text-lg font-bold text-white mb-1">5</Text>
            <Text className="text-xs text-blue-100">Active</Text>
          </View>
          <View className="bg-white/10 rounded-lg p-3 items-center flex-1 border border-white/20">
            <Text className="text-lg font-bold text-white mb-1">18</Text>
            <Text className="text-xs text-blue-100">Total</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Menu Items */}
      <ScrollView className="flex-1 py-2" showsVerticalScrollIndicator={false}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const activeRouteIndex = props.state.index;
          const activeRouteName = props.state.routes[activeRouteIndex].name;
          const isActive = activeRouteName === item.route;

          return (
            <TouchableOpacity
              key={item.route}
              onPress={() => props.navigation.navigate(item.route)}
              className={`flex-row items-center px-6 py-4 ${isActive ? 'bg-blue-50' : 'active:bg-gray-50'}`}
            >
              <Icon color={isActive ? '#2563EB' : '#4b5563'} size={20} />
              <Text className={`flex-1 ml-4 font-medium ${isActive ? 'text-blue-600' : 'text-gray-700'}`}>
                {item.label}
              </Text>
              {item.badge && (
                <View className="bg-red-500 px-2 py-0.5 rounded-full">
                  <Text className="text-white text-xs font-bold">{item.badge}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Sign Out Button */}
      <View className="p-4 border-t border-gray-200" style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
        <TouchableOpacity
          onPress={() => setShowSignOutDialog(true)}
          className="flex-row items-center px-4 py-3 active:bg-red-50 rounded-lg"
        >
          <LogOut color="#dc2626" size={20} />
          <Text className="ml-3 font-medium text-red-600">Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* Sign Out Confirmation Dialog */}
      <Modal visible={showSignOutDialog} transparent animationType="fade">
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-white rounded-xl w-full max-w-md p-6">
            <View className="flex-row items-center mb-4">
              <View className="w-12 h-12 bg-yellow-100 rounded-full items-center justify-center mr-3">
                <AlertTriangle color="#ca8a04" size={24} />
              </View>
              <View>
                <Text className="text-xl font-bold text-gray-900">Sign Out?</Text>
                <Text className="text-sm text-gray-600">You'll need to sign in again</Text>
              </View>
            </View>

            <Text className="text-gray-700 mb-6">
              Are you sure you want to sign out of your account?
            </Text>

            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setShowSignOutDialog(false)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg items-center justify-center active:bg-gray-50"
              >
                <Text className="font-medium text-gray-700">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSignOut}
                className="flex-1 bg-red-600 px-4 py-3 rounded-lg flex-row items-center justify-center active:bg-red-700"
              >
                <LogOut color="white" size={20} />
                <Text className="font-bold text-white ml-2">Sign Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
