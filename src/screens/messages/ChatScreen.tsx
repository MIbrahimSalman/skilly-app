import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, TextInput, FlatList, KeyboardAvoidingView, Platform, SafeAreaView, ActivityIndicator } from 'react-native';
import { ArrowLeft, Send } from 'lucide-react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Avatar } from '../../components/ui/Avatar';
import { MessagesStackParamList } from '../../types/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { getUser } from '../../services/firebase/userService';
import {
  buildConversationId,
  sendMessage,
  subscribeToMessages,
  markConversationRead,
  ChatMessage,
} from '../../services/firebase/messageService';

type NavigationProp = NativeStackNavigationProp<MessagesStackParamList, 'Chat'>;
type ScreenRouteProp = RouteProp<MessagesStackParamList, 'Chat'>;

export function ChatScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRouteProp>();
  const { userId: otherUserId } = route.params;
  const { user } = useAuth();

  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [otherUser, setOtherUser] = useState<{ name: string; avatar: string } | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const conversationId = user?.uid ? buildConversationId(user.uid, otherUserId) : '';

  // Load the other user's profile
  useEffect(() => {
    getUser(otherUserId).then((u) => {
      if (u) setOtherUser({ name: u.name, avatar: u.avatar || '??' });
    });
  }, [otherUserId]);

  // Subscribe to real-time messages
  useEffect(() => {
    if (!conversationId) return;

    const unsubscribe = subscribeToMessages(conversationId, (msg) => {
      setMessages((prev) => {
        // Prepend for inverted FlatList, avoid duplicates
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [msg, ...prev];
      });
      setIsLoading(false);
    });

    // Mark conversation as read when user opens it
    if (user?.uid) markConversationRead(conversationId, user.uid);

    return unsubscribe;
  }, [conversationId, user?.uid]);

  const handleSend = async () => {
    if (!messageText.trim() || !user?.uid || isSending) return;

    const text = messageText.trim();
    setMessageText('');
    setIsSending(true);

    try {
      await sendMessage(conversationId, user.uid, otherUserId, text);
    } catch {
      setMessageText(text); // Restore on failure
    } finally {
      setIsSending(false);
    }
  };

  const renderItem = ({ item }: { item: ChatMessage }) => {
    const isMe = item.senderId === user?.uid;
    const time = new Date(item.timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

    return (
      <View className={`mb-4 flex-row ${isMe ? 'justify-end' : 'justify-start'}`}>
        <View className={`max-w-[80%] rounded-2xl px-4 py-3 ${isMe ? 'bg-blue-600 rounded-br-sm' : 'bg-gray-100 rounded-bl-sm'}`}>
          <Text className={`text-base ${isMe ? 'text-white' : 'text-gray-900'}`}>{item.text}</Text>
          <Text className={`text-[10px] mt-1 ${isMe ? 'text-blue-100 text-right' : 'text-gray-500 text-left'}`}>
            {time}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'android' ? 0 : 0}
      >
        {/* Header */}
        <View className="flex-row items-center border-b border-gray-200 px-4 py-3 bg-white">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-3 p-1">
            <ArrowLeft color="#4b5563" size={24} />
          </TouchableOpacity>
          <Avatar initials={otherUser?.avatar ?? '??'} size="md" />
          <View className="ml-3 flex-1">
            <Text className="font-semibold text-slate-900">
              {otherUser?.name ?? 'Loading...'}
            </Text>
          </View>
        </View>

        {/* Messages */}
        {isLoading ? (
          <View className="flex-1 items-center justify-center bg-slate-50">
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : (
          <FlatList
            data={messages}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            inverted
            contentContainerStyle={{ padding: 16 }}
            className="flex-1 bg-slate-50"
          />
        )}

        {/* Input */}
        <View className="border-t border-gray-200 p-4 bg-white flex-row items-end pb-8">
          <TextInput
            value={messageText}
            onChangeText={setMessageText}
            placeholder="Type a message..."
            multiline
            className="flex-1 bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 max-h-32 text-gray-900"
            style={{ minHeight: 48 }}
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!messageText.trim() || isSending}
            className={`ml-2 w-12 h-12 rounded-xl items-center justify-center ${messageText.trim() && !isSending ? 'bg-blue-600' : 'bg-gray-300'}`}
          >
            <Send color="white" size={20} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
