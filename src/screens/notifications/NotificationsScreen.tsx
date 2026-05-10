import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Clock, BookOpen, UserPlus, Calendar as CalendarIcon } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { NotificationsStackParamList } from '../../types/navigation';

type Tab = "all" | "requests" | "reminders" | "content";
type NavigationProp = NativeStackNavigationProp<NotificationsStackParamList, 'NotificationsMain'>;

const connectionRequests = [
  { id: '1', type: "request", user: "David Chen", avatar: "DC", message: "Wants to connect", skill: "Photography", time: "2 hours ago" },
  { id: '2', type: "request", user: "Maria Garcia", avatar: "MG", message: "Sent you a connection request", skill: "Data Science", time: "5 hours ago" },
];

const meetingReminders = [
  { id: '1', title: "Python Programming Session", teacher: "Sarah Chen", avatar: "SC", time: "Meeting in 1 hour", details: "May 2, 2026 at 2:00 PM" },
  { id: '2', title: "Guitar Basics Lesson", teacher: "Mike Johnson", avatar: "MJ", time: "Meeting in 3 hours", details: "May 2, 2026 at 4:00 PM" },
];

const contentNotifications = [
  { id: '1', teacher: "Emma Rodriguez", avatar: "ER", contentTitle: "React Hooks Tutorial - Part 3", contentType: "Video", uploadedTime: "30 minutes ago" },
  { id: '2', teacher: "James Wilson", avatar: "JW", contentTitle: "Advanced CSS Grid Layout Guide", contentType: "PDF", uploadedTime: "2 hours ago" },
];

export function NotificationsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [activeTab, setActiveTab] = useState<Tab>("all");

  const totalNotifications = connectionRequests.length + meetingReminders.length + contentNotifications.length;

  const TabButton = ({ id, label, count }: { id: Tab, label: string, count: number }) => (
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

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View className="mb-6">
          <Text className="text-2xl font-semibold mb-1 text-slate-900">Notifications</Text>
          <Text className="text-gray-600">{totalNotifications} notification{totalNotifications !== 1 ? 's' : ''}</Text>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 mb-6 overflow-hidden">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="border-b border-gray-200 flex-row">
            <TabButton id="all" label="All" count={totalNotifications} />
            <TabButton id="requests" label="Requests" count={connectionRequests.length} />
            <TabButton id="reminders" label="Reminders" count={meetingReminders.length} />
            <TabButton id="content" label="New Content" count={contentNotifications.length} />
          </ScrollView>

          <View className="p-4">
            {(activeTab === 'all' || activeTab === 'requests') && connectionRequests.length > 0 && (
              <View className="mb-6">
                <View className="flex-row items-center gap-2 mb-3">
                  <UserPlus color="#2563eb" size={20} />
                  <Text className="font-bold text-gray-900">Connection Requests</Text>
                  <Text className="text-sm text-gray-600">({connectionRequests.length})</Text>
                </View>
                <View className="space-y-3">
                  {connectionRequests.map((request) => (
                    <View key={request.id} className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-3">
                      <View className="flex-row items-start gap-3">
                        <Avatar initials={request.avatar} size="md" />
                        <View className="flex-1">
                          <Text className="font-bold text-gray-900 mb-1">{request.user}</Text>
                          <Text className="text-sm text-gray-700 mb-1">{request.message}</Text>
                          <Text className="text-sm text-gray-600">Offers: {request.skill}</Text>
                          <Text className="text-xs text-gray-500 mt-2">{request.time}</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {(activeTab === 'all' || activeTab === 'reminders') && meetingReminders.length > 0 && (
              <View className="mb-6">
                <View className="flex-row items-center gap-2 mb-3">
                  <Clock color="#ca8a04" size={20} />
                  <Text className="font-bold text-gray-900">Meeting Reminders</Text>
                  <Text className="text-sm text-gray-600">({meetingReminders.length})</Text>
                </View>
                <View className="space-y-3">
                  {meetingReminders.map((reminder) => (
                    <View key={reminder.id} className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-3">
                      <View className="flex-row items-start gap-3">
                        <Avatar initials={reminder.avatar} size="md" />
                        <View className="flex-1">
                          <Text className="font-bold text-gray-900 mb-1">{reminder.title}</Text>
                          <Text className="text-sm text-gray-700 mb-1">with {reminder.teacher}</Text>
                          <Text className="text-sm font-bold text-yellow-700">{reminder.time}</Text>
                          <Text className="text-xs text-gray-600">{reminder.details}</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {(activeTab === 'all' || activeTab === 'content') && contentNotifications.length > 0 && (
              <View className="mb-2">
                <View className="flex-row items-center gap-2 mb-3">
                  <BookOpen color="#16a34a" size={20} />
                  <Text className="font-bold text-gray-900">New Content</Text>
                  <Text className="text-sm text-gray-600">({contentNotifications.length})</Text>
                </View>
                <View className="space-y-3">
                  {contentNotifications.map((content) => (
                    <View key={content.id} className="bg-green-50 border border-green-200 rounded-xl p-4 mb-3">
                      <View className="flex-row items-start gap-3">
                        <Avatar initials={content.avatar} size="md" />
                        <View className="flex-1">
                          <Text className="font-bold text-gray-900 mb-1">{content.contentTitle}</Text>
                          <Text className="text-sm text-gray-700 mb-1">by {content.teacher}</Text>
                          <View className="flex-row items-center gap-2 mt-1">
                            <View className="px-2 py-1 bg-green-600 rounded-full">
                              <Text className="text-[10px] text-white font-medium">{content.contentType}</Text>
                            </View>
                            <Text className="text-xs text-gray-600">{content.uploadedTime}</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {activeTab === 'requests' && connectionRequests.length === 0 && (
              <View className="items-center py-12">
                <UserPlus color="#d1d5db" size={48} className="mb-4" />
                <Text className="text-lg font-medium text-gray-900 mb-2">No connection requests</Text>
                <Text className="text-gray-500">New requests will appear here</Text>
              </View>
            )}

            {activeTab === 'reminders' && meetingReminders.length === 0 && (
              <View className="items-center py-12">
                <Clock color="#d1d5db" size={48} className="mb-4" />
                <Text className="text-lg font-medium text-gray-900 mb-2">No upcoming meetings</Text>
                <Text className="text-gray-500">Meeting reminders will appear here when you have scheduled sessions</Text>
              </View>
            )}

            {activeTab === 'content' && contentNotifications.length === 0 && (
              <View className="items-center py-12">
                <BookOpen color="#d1d5db" size={48} className="mb-4" />
                <Text className="text-lg font-medium text-gray-900 mb-2">No new content</Text>
                <Text className="text-gray-500">Your teachers haven't uploaded any new content yet</Text>
              </View>
            )}

            {activeTab === 'all' && totalNotifications === 0 && (
              <View className="items-center py-12">
                <CalendarIcon color="#d1d5db" size={48} className="mb-4" />
                <Text className="text-lg font-medium text-gray-900 mb-2">No notifications</Text>
                <Text className="text-gray-500">You're all caught up!</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}
