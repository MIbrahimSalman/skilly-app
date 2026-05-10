import { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, FlatList, KeyboardAvoidingView, Platform, SafeAreaView } from 'react-native';
import { ArrowLeft, Send } from 'lucide-react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Avatar } from '../../components/ui/Avatar';
import { MessagesStackParamList } from '../../types/navigation';

type NavigationProp = NativeStackNavigationProp<MessagesStackParamList, 'Chat'>;
type ScreenRouteProp = RouteProp<MessagesStackParamList, 'Chat'>;

export function ChatScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRouteProp>();
  const { userId } = route.params;

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    { id: '5', sender: "them", text: "Great! See you at 2 PM tomorrow", timestamp: "10:40 AM" },
    { id: '4', sender: "me", text: "Perfect! I'll send you a Google Meet link", timestamp: "10:36 AM" },
    { id: '3', sender: "them", text: "How about this Thursday at 2 PM?", timestamp: "10:35 AM" },
    { id: '2', sender: "me", text: "Great to hear! I'm looking forward to teaching you. When would you like to start?", timestamp: "10:32 AM" },
    { id: '1', sender: "them", text: "Hi! I'm excited to learn web development from you", timestamp: "10:30 AM" },
  ]);

  const user = { name: "Sarah Chen", avatar: "SC", online: true };

  const handleSend = () => {
    if (message.trim()) {
      const newMessage = {
        id: Date.now().toString(),
        sender: "me",
        text: message.trim(),
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      };
      // For inverted FlatList, prepend to list
      setMessages([newMessage, ...messages]);
      setMessage("");
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const isMe = item.sender === "me";
    return (
      <View className={`mb-4 flex-row ${isMe ? "justify-end" : "justify-start"}`}>
        <View className={`max-w-[80%] rounded-2xl px-4 py-3 ${isMe ? "bg-blue-600 rounded-br-sm" : "bg-gray-100 rounded-bl-sm"}`}>
          <Text className={`text-base ${isMe ? "text-white" : "text-gray-900"}`}>{item.text}</Text>
          <Text className={`text-[10px] mt-1 ${isMe ? "text-blue-100 text-right" : "text-gray-500 text-left"}`}>
            {item.timestamp}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="flex-row items-center border-b border-gray-200 px-4 py-3 bg-white">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-3 p-1">
            <ArrowLeft color="#4b5563" size={24} />
          </TouchableOpacity>
          <View className="relative">
            <Avatar initials={user.avatar} size="md" />
            {user.online && (
              <View className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
            )}
          </View>
          <View className="ml-3 flex-1">
            <Text className="font-semibold text-slate-900">{user.name}</Text>
            <Text className="text-xs text-gray-500">{user.online ? "Online" : "Offline"}</Text>
          </View>
        </View>

        <FlatList
          data={messages}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          inverted
          contentContainerStyle={{ padding: 16 }}
          className="flex-1 bg-slate-50"
        />

        <View className="border-t border-gray-200 p-4 bg-white flex-row items-end pb-8">
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Type a message..."
            multiline
            className="flex-1 bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 max-h-32 text-gray-900"
            style={{ minHeight: 48 }}
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!message.trim()}
            className={`ml-2 w-12 h-12 rounded-xl items-center justify-center ${message.trim() ? "bg-blue-600" : "bg-gray-300"}`}
          >
            <Send color="white" size={20} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
