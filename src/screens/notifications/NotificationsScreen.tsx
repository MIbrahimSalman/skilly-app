import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Clock, BookOpen, UserPlus, Calendar as CalendarIcon, CheckCheck } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { NotificationsStackParamList } from '../../types/navigation';
import { useAuth } from '../../contexts/AuthContext';
import {
  subscribeToNotifications,
  markAllNotificationsRead,
  NotificationDoc,
} from '../../services/firebase/notificationService';
import { ToastService } from '../../services/toast';

type Tab = 'all' | 'requests' | 'reminders' | 'content';
type NavigationProp = NativeStackNavigationProp<NotificationsStackParamList, 'NotificationsMain'>;

export function NotificationsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('all');
  const [notifications, setNotifications] = useState<NotificationDoc[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMarkingRead, setIsMarkingRead] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribe = subscribeToNotifications(user.uid, (data) => {
      setNotifications(data);
      setIsLoading(false);
    });

    return unsubscribe;
  }, [user?.uid]);

  const requests = notifications.filter((n) => n.type === 'request');
  const reminders = notifications.filter((n) => n.type === 'session_reminder');
  const content = notifications.filter((n) => n.type === 'content');
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = async () => {
    if (!user?.uid || unreadCount === 0) return;
    setIsMarkingRead(true);
    try {
      await markAllNotificationsRead(user.uid);
      ToastService.success('All notifications marked as read');
    } catch {
      ToastService.error('Failed to mark as read');
    } finally {
      setIsMarkingRead(false);
    }
  };

  const TabButton = ({ id, label, count }: { id: Tab; label: string; count: number }) => (
    <TouchableOpacity
      onPress={() => setActiveTab(id)}
      className={`px-4 py-3 flex-row items-center border-b-2 ${activeTab === id ? 'border-blue-600 bg-blue-50' : 'border-transparent'}`}
    >
      <Text className={`font-medium ${activeTab === id ? 'text-blue-600' : 'text-gray-600'}`}>{label}</Text>
      {count > 0 && (
        <View className="bg-red-500 rounded-full px-1.5 py-0.5 ml-2">
          <Text className="text-white text-[10px] font-bold">{count}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const filteredNotifications =
    activeTab === 'all' ? notifications :
    activeTab === 'requests' ? requests :
    activeTab === 'reminders' ? reminders : content;

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row justify-between items-start mb-6">
          <View>
            <Text className="text-2xl font-semibold mb-1 text-slate-900">Notifications</Text>
            <Text className="text-gray-600">{notifications.length} notification{notifications.length !== 1 ? 's' : ''}</Text>
          </View>
          {unreadCount > 0 && (
            <TouchableOpacity
              onPress={handleMarkAllRead}
              disabled={isMarkingRead}
              className="flex-row items-center gap-1 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg"
            >
              <CheckCheck color="#2563eb" size={16} />
              <Text className="text-blue-700 text-sm font-medium">Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>

        <View className="bg-white rounded-xl border border-gray-200 mb-6 overflow-hidden">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="border-b border-gray-200 flex-row">
            <TabButton id="all" label="All" count={unreadCount} />
            <TabButton id="requests" label="Requests" count={requests.filter(n => !n.read).length} />
            <TabButton id="reminders" label="Reminders" count={reminders.filter(n => !n.read).length} />
            <TabButton id="content" label="New Content" count={content.filter(n => !n.read).length} />
          </ScrollView>

          <View className="p-4">
            {isLoading ? (
              <View className="items-center py-8">
                <ActivityIndicator size="large" color="#2563EB" />
              </View>
            ) : filteredNotifications.length > 0 ? (
              filteredNotifications.map((notif) => (
                <View
                  key={notif.id}
                  className={`rounded-xl p-4 mb-3 border ${
                    notif.type === 'request' ? 'bg-blue-50 border-blue-200' :
                    notif.type === 'session_reminder' ? 'bg-yellow-50 border-yellow-200' :
                    notif.type === 'content' ? 'bg-green-50 border-green-200' :
                    'bg-gray-50 border-gray-200'
                  } ${!notif.read ? 'opacity-100' : 'opacity-75'}`}
                >
                  <View className="flex-row items-start gap-3">
                    {notif.fromUserId ? (
                      <Avatar
                        initials={(notif.fromUserName ?? notif.fromUserId).slice(0, 2).toUpperCase()}
                        size="md"
                      />
                    ) : (
                      <View className="w-10 h-10 bg-gray-200 rounded-full items-center justify-center">
                        <CalendarIcon color="#6b7280" size={20} />
                      </View>
                    )}
                    <View className="flex-1">
                      {!notif.read && (
                        <View className="w-2 h-2 bg-blue-500 rounded-full absolute top-0 right-0" />
                      )}
                      <Text className="font-bold text-gray-900 mb-0.5">{notif.title}</Text>
                      <Text className="text-sm text-gray-700">{notif.message}</Text>
                      <Text className="text-xs text-gray-400 mt-1">
                        {notif.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                      </Text>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View className="items-center py-12">
                <CalendarIcon color="#d1d5db" size={48} />
                <Text className="text-lg font-medium text-gray-900 mb-2 mt-4">No notifications</Text>
                <Text className="text-gray-500">You're all caught up!</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}
