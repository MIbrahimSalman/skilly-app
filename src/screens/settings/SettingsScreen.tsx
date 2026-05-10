import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, Switch, TextInput } from 'react-native';
import { Bell, Lock, Globe, Moon, Sun, ChevronRight, Trash2, AlertTriangle, Type, Languages, Plus, Minus, ArrowLeft } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { DrawerParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';

type NavigationProp = DrawerNavigationProp<DrawerParamList, 'Settings'>;

export function SettingsScreen() {
  const navigation = useNavigation<NavigationProp>();
  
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

  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [fontSize, setFontSize] = useState<"small" | "medium" | "large">("medium");
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  const toggleNotification = (key: keyof typeof notifications) => {
    const newState = !notifications[key];
    setNotifications(prev => ({ ...prev, [key]: newState }));
    ToastService.success(newState ? "Notifications enabled" : "Notifications disabled");
  };

  const toggleEmail = (key: keyof typeof emailPreferences) => {
    const newState = !emailPreferences[key];
    setEmailPreferences(prev => ({ ...prev, [key]: newState }));
    ToastService.success(newState ? "Email enabled" : "Email disabled");
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmText !== "DELETE") {
      ToastService.error("Confirmation required", 'Type "DELETE" to confirm');
      return;
    }

    ToastService.success("Account deleted");
    setShowDeleteConfirm(false);
    // In real app, logout here
  };

  const SettingRow = ({ title, description, value, onValueChange }: any) => (
    <View className="flex-row items-center justify-between py-4 px-6 border-b border-gray-100">
      <View className="flex-1 pr-4">
        <Text className="font-medium text-slate-900">{title}</Text>
        <Text className="text-sm text-gray-600">{description}</Text>
      </View>
      <Switch 
        value={value} 
        onValueChange={onValueChange} 
        trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
        thumbColor={value ? '#2563eb' : '#f3f4f6'}
      />
    </View>
  );

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center mb-6">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-3">
            <ArrowLeft color="#4b5563" size={24} />
          </TouchableOpacity>
          <Text className="text-2xl font-semibold text-slate-900">Settings</Text>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 mb-4 overflow-hidden">
          <View className="px-6 py-4 border-b border-gray-200 flex-row items-center gap-3 bg-gray-50">
            <Bell color="#4b5563" size={20} />
            <Text className="font-semibold text-slate-900">Notifications</Text>
          </View>
          <View>
            <SettingRow title="Match Requests" description="Get notified when someone wants to connect" value={notifications.matchRequests} onValueChange={() => toggleNotification('matchRequests')} />
            <SettingRow title="New Messages" description="Get notified about new chat messages" value={notifications.newMessages} onValueChange={() => toggleNotification('newMessages')} />
            <SettingRow title="Session Reminders" description="Reminders 24h and 1h before sessions" value={notifications.sessionReminders} onValueChange={() => toggleNotification('sessionReminders')} />
            <SettingRow title="Content Uploaded" description="When teachers upload new content for you" value={notifications.contentUploaded} onValueChange={() => toggleNotification('contentUploaded')} />
            <SettingRow title="Ratings & Reviews" description="When someone rates your teaching" value={notifications.ratings} onValueChange={() => toggleNotification('ratings')} />
          </View>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 mb-4 overflow-hidden">
          <View className="px-6 py-4 border-b border-gray-200 flex-row items-center gap-3 bg-gray-50">
            <Globe color="#4b5563" size={20} />
            <Text className="font-semibold text-slate-900">Email Preferences</Text>
          </View>
          <View>
            <SettingRow title="Weekly Digest" description="Summary of your activity and matches" value={emailPreferences.weeklyDigest} onValueChange={() => toggleEmail('weeklyDigest')} />
            <SettingRow title="Marketing Emails" description="Updates, tips, and platform news" value={emailPreferences.marketing} onValueChange={() => toggleEmail('marketing')} />
          </View>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 mb-4 overflow-hidden">
          <View className="px-6 py-4 border-b border-gray-200 flex-row items-center gap-3 bg-gray-50">
            {theme === 'dark' ? <Moon color="#4b5563" size={20} /> : <Sun color="#4b5563" size={20} />}
            <Text className="font-semibold text-slate-900">Appearance</Text>
          </View>
          <View>
            <SettingRow 
              title="Dark Mode" 
              description="Switch between light and dark theme" 
              value={theme === 'dark'} 
              onValueChange={() => {
                setTheme(theme === 'light' ? 'dark' : 'light');
                ToastService.success(theme === 'light' ? "Dark mode enabled" : "Light mode enabled");
              }} 
            />
          </View>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 mb-4 overflow-hidden">
          <View className="px-6 py-4 border-b border-gray-200 flex-row items-center gap-3 bg-gray-50">
            <Type color="#4b5563" size={20} />
            <Text className="font-semibold text-slate-900">Accessibility</Text>
          </View>
          <View className="p-6 border-b border-gray-100">
            <Text className="font-medium mb-1 text-slate-900">Font Size</Text>
            <Text className="text-sm text-gray-600 mb-4">Adjust text size for better readability</Text>
            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setFontSize('small')} className={`flex-1 py-3 items-center rounded-lg border ${fontSize === 'small' ? 'border-blue-600 bg-blue-50' : 'border-gray-300'}`}>
                <Text className={`font-medium ${fontSize === 'small' ? 'text-blue-900' : 'text-gray-700'}`}>Small</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFontSize('medium')} className={`flex-1 py-3 items-center rounded-lg border ${fontSize === 'medium' ? 'border-blue-600 bg-blue-50' : 'border-gray-300'}`}>
                <Text className={`font-medium ${fontSize === 'medium' ? 'text-blue-900' : 'text-gray-700'}`}>Medium</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFontSize('large')} className={`flex-1 py-3 items-center rounded-lg border ${fontSize === 'large' ? 'border-blue-600 bg-blue-50' : 'border-gray-300'}`}>
                <Text className={`font-medium ${fontSize === 'large' ? 'text-blue-900' : 'text-gray-700'}`}>Large</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View className="p-6">
            <View className="flex-row items-center gap-2 mb-1">
              <Languages color="#4b5563" size={20} />
              <Text className="font-medium text-slate-900">Language</Text>
            </View>
            <Text className="text-sm text-gray-600 mb-4">Select your preferred language</Text>
            <View className="flex-row flex-wrap gap-2">
              {['English', 'Spanish', 'French', 'German'].map(lang => (
                <TouchableOpacity 
                  key={lang} 
                  onPress={() => setSelectedLanguage(lang)}
                  className={`px-4 py-2 rounded-lg border ${selectedLanguage === lang ? 'border-blue-600 bg-blue-50' : 'border-gray-300'}`}
                >
                  <Text className={selectedLanguage === lang ? 'text-blue-900 font-medium' : 'text-gray-700'}>{lang}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 mb-4 overflow-hidden">
          <View className="px-6 py-4 border-b border-gray-200 flex-row items-center gap-3 bg-gray-50">
            <Lock color="#4b5563" size={20} />
            <Text className="font-semibold text-slate-900">Security & Privacy</Text>
          </View>
          <View>
            <TouchableOpacity className="flex-row items-center justify-between p-6 border-b border-gray-100">
              <View>
                <Text className="font-medium text-slate-900">Change Password</Text>
                <Text className="text-sm text-gray-600">Update your account password</Text>
              </View>
              <ChevronRight color="#9ca3af" size={20} />
            </TouchableOpacity>
            <TouchableOpacity className="flex-row items-center justify-between p-6 border-b border-gray-100">
              <View>
                <Text className="font-medium text-slate-900">Privacy Settings</Text>
                <Text className="text-sm text-gray-600">Control who can see your profile</Text>
              </View>
              <ChevronRight color="#9ca3af" size={20} />
            </TouchableOpacity>
            <TouchableOpacity className="flex-row items-center justify-between p-6">
              <View>
                <Text className="font-medium text-slate-900">Blocked Users</Text>
                <Text className="text-sm text-gray-600">Manage your blocked users list</Text>
              </View>
              <ChevronRight color="#9ca3af" size={20} />
            </TouchableOpacity>
          </View>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 mb-4 overflow-hidden">
          <TouchableOpacity className="flex-row items-center justify-between p-6 border-b border-gray-100">
            <View>
              <Text className="font-medium text-slate-900">Terms of Service</Text>
              <Text className="text-sm text-gray-600">Read our terms and conditions</Text>
            </View>
            <ChevronRight color="#9ca3af" size={20} />
          </TouchableOpacity>
          <TouchableOpacity className="flex-row items-center justify-between p-6">
            <View>
              <Text className="font-medium text-slate-900">Privacy Policy</Text>
              <Text className="text-sm text-gray-600">How we handle your data</Text>
            </View>
            <ChevronRight color="#9ca3af" size={20} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          onPress={() => setShowDeleteConfirm(true)}
          className="bg-red-50 border border-red-200 rounded-xl p-6 flex-row items-center justify-between"
        >
          <View>
            <Text className="font-bold text-red-600 mb-1">Delete Account</Text>
            <Text className="text-sm text-gray-600">Permanently delete your account and all data</Text>
          </View>
          <Trash2 color="#dc2626" size={24} />
        </TouchableOpacity>

        <Text className="text-center text-sm text-gray-500 mt-6">Skilly v1.0.0</Text>
      </ScrollView>

      <Modal visible={showDeleteConfirm} transparent animationType="fade">
        <View className="flex-1 bg-black/50 justify-center p-4">
          <View className="bg-white rounded-xl w-full p-6">
            <View className="flex-row items-center gap-3 mb-4">
              <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center">
                <AlertTriangle color="#dc2626" size={24} />
              </View>
              <View>
                <Text className="text-xl font-bold text-red-600">Delete Account</Text>
                <Text className="text-sm text-gray-600">This action is permanent</Text>
              </View>
            </View>

            <View className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <Text className="text-sm font-semibold text-red-900 mb-1">Warning:</Text>
              <Text className="text-sm text-red-800 mb-1">• All your profile data will be deleted</Text>
              <Text className="text-sm text-red-800 mb-1">• All your matches will be removed</Text>
              <Text className="text-sm text-red-800 mb-1">• All your messages will be deleted</Text>
              <Text className="text-sm text-red-800">• This action cannot be undone</Text>
            </View>

            <Text className="text-sm font-medium text-gray-700 mb-2">Type DELETE to confirm</Text>
            <TextInput
              value={deleteConfirmText}
              onChangeText={setDeleteConfirmText}
              placeholder="DELETE"
              className="border border-gray-300 rounded-lg px-4 py-3 mb-4 text-gray-900"
            />

            <View className="flex-row gap-3">
              <AppButton 
                title="Cancel" 
                variant="secondary" 
                onPress={() => {
                  setShowDeleteConfirm(false);
                  setDeleteConfirmText("");
                }} 
                className="flex-1" 
              />
              <AppButton 
                title="Delete Account" 
                onPress={handleDeleteAccount} 
                className="flex-1 bg-red-600" 
                disabled={deleteConfirmText !== 'DELETE'}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}
