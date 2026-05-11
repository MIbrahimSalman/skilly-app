import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { MessageCircle } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { MessagesStackParamList } from '../../types/navigation';
import { AppButton } from '../../components/ui/AppButton';
import { useAuth } from '../../contexts/AuthContext';
import { subscribeToConversations, ConversationMeta } from '../../services/firebase/messageService';
import { getUser } from '../../services/firebase/userService';

type NavigationProp = NativeStackNavigationProp<MessagesStackParamList, 'MessagesMain'>;

interface ConversationDisplay extends ConversationMeta {
  otherUserName: string;
  otherUserAvatar: string;
}

function formatTime(timestamp: number): string {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / 86400000);

  if (diffDays === 0) {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function MessagesScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ConversationDisplay[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribe = subscribeToConversations(user.uid, async (metas) => {
      // Enrich each conversation with the other user's name and avatar
      const enriched = await Promise.all(
        metas.map(async (meta) => {
          const otherUser = await getUser(meta.otherUserId);
          return {
            ...meta,
            otherUserName: otherUser?.name ?? 'Unknown',
            otherUserAvatar: otherUser?.avatar ?? '??',
          };
        }),
      );
      setConversations(enriched);
      setIsLoading(false);
    });

    return unsubscribe;
  }, [user?.uid]);

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <Text className="text-2xl font-semibold mb-6 text-slate-900">Messages</Text>

        {isLoading ? (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : conversations.length > 0 ? (
          <View className="space-y-3">
            {conversations.map((conv) => (
              <TouchableOpacity
                key={conv.id}
                onPress={() => navigation.navigate('Chat', { userId: conv.otherUserId })}
                className="bg-white rounded-xl border border-gray-200 p-4 mb-3 shadow-sm"
              >
                <View className="flex-row items-center gap-3">
                  <View className="relative">
                    <Avatar initials={conv.otherUserAvatar} size="lg" />
                  </View>

                  <View className="flex-1">
                    <View className="flex-row justify-between items-start mb-1">
                      <Text className="font-medium text-slate-900">{conv.otherUserName}</Text>
                      <Text className="text-xs text-gray-500">{formatTime(conv.lastMessageTimestamp)}</Text>
                    </View>
                    <View className="flex-row justify-between items-center mt-1">
                      <Text
                        className={`text-sm flex-1 mr-2 ${conv.unreadCount > 0 ? 'font-medium text-gray-900' : 'text-gray-600'}`}
                        numberOfLines={1}
                      >
                        {conv.lastMessageText || 'No messages yet'}
                      </Text>
                      {conv.unreadCount > 0 && (
                        <View className="bg-blue-600 rounded-full px-2 py-0.5">
                          <Text className="text-white text-xs font-bold">{conv.unreadCount}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View className="bg-white rounded-xl border border-gray-200 p-12 items-center justify-center">
            <MessageCircle color="#d1d5db" size={64} />
            <Text className="text-lg font-medium text-gray-900 mb-2 mt-4">No messages yet</Text>
            <Text className="text-gray-600 mb-6 text-center">
              Accept a connection request to start chatting
            </Text>
            <AppButton title="Find Skills" onPress={() => {}} />
          </View>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
}
