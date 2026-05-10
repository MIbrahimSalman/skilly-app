import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { MessageCircle } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { MessagesStackParamList } from '../../types/navigation';
import { AppButton } from '../../components/ui/AppButton';

type NavigationProp = NativeStackNavigationProp<MessagesStackParamList, 'MessagesMain'>;

const conversations = [
  {
    id: '1',
    user: "Sarah Chen",
    avatar: "SC",
    lastMessage: "Great! See you at 2 PM tomorrow",
    timestamp: "5m ago",
    unread: 2,
    online: true,
  },
  {
    id: '2',
    user: "James Wilson",
    avatar: "JW",
    lastMessage: "Thanks for the session today!",
    timestamp: "1h ago",
    unread: 0,
    online: false,
  },
  {
    id: '3',
    user: "Emma Rodriguez",
    avatar: "ER",
    lastMessage: "Looking forward to our first trial session",
    timestamp: "3h ago",
    unread: 1,
    online: true,
  },
];

export function MessagesScreen() {
  const navigation = useNavigation<NavigationProp>();

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <Text className="text-2xl font-semibold mb-6 text-slate-900">Messages</Text>

        {conversations.length > 0 ? (
          <View className="space-y-3">
            {conversations.map((conversation) => (
              <TouchableOpacity
                key={conversation.id}
                onPress={() => navigation.navigate('Chat', { userId: conversation.id })}
                className="bg-white rounded-xl border border-gray-200 p-4 mb-3 shadow-sm"
              >
                <View className="flex-row items-center gap-3">
                  <View className="relative">
                    <Avatar initials={conversation.avatar} size="lg" />
                    {conversation.online && (
                      <View className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full" />
                    )}
                  </View>

                  <View className="flex-1">
                    <View className="flex-row justify-between items-start mb-1">
                      <Text className="font-medium text-slate-900">{conversation.user}</Text>
                      <Text className="text-xs text-gray-500">{conversation.timestamp}</Text>
                    </View>
                    <View className="flex-row justify-between items-center mt-1">
                      <Text 
                        className={`text-sm flex-1 mr-2 ${conversation.unread > 0 ? 'font-medium text-gray-900' : 'text-gray-600'}`}
                        numberOfLines={1}
                      >
                        {conversation.lastMessage}
                      </Text>
                      {conversation.unread > 0 && (
                        <View className="bg-blue-600 rounded-full px-2 py-0.5">
                          <Text className="text-white text-xs font-bold">{conversation.unread}</Text>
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
            <MessageCircle color="#d1d5db" size={64} className="mb-4" />
            <Text className="text-lg font-medium text-gray-900 mb-2">No messages yet</Text>
            <Text className="text-gray-600 mb-6 text-center">Start a conversation with your matched partners</Text>
            <AppButton
              title="View Matches"
              // In a real app this would go to matches/search tab
              onPress={() => {}}
            />
          </View>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
}
