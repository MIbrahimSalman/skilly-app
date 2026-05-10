import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { UserPlus, ArrowLeft, Check, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { DrawerParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';

type NavigationProp = DrawerNavigationProp<DrawerParamList, 'ConnectionRequests'>;

const initialRequests = [
  { id: '1', user: "David Chen", avatar: "DC", message: "Wants to connect", skill: "Photography", time: "2 hours ago" },
  { id: '2', user: "Maria Garcia", avatar: "MG", message: "Sent you a connection request", skill: "Data Science", time: "5 hours ago" },
];

export function ConnectionRequestsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [requests, setRequests] = useState(initialRequests);

  const handleAccept = (id: string, name: string) => {
    setRequests(prev => prev.filter(req => req.id !== id));
    ToastService.success(`Connection accepted`, `You are now connected with ${name}`);
  };

  const handleDecline = (id: string) => {
    setRequests(prev => prev.filter(req => req.id !== id));
    ToastService.info(`Connection declined`);
  };

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center mb-6">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-3">
            <ArrowLeft color="#4b5563" size={24} />
          </TouchableOpacity>
          <Text className="text-2xl font-semibold text-slate-900">Connection Requests</Text>
        </View>

        {requests.length > 0 ? (
          <View className="space-y-4">
            {requests.map((request) => (
              <View key={request.id} className="bg-white rounded-xl border border-gray-200 p-4 mb-4 shadow-sm">
                <View className="flex-row items-start gap-3 mb-3">
                  <Avatar initials={request.avatar} size="lg" />
                  <View className="flex-1">
                    <Text className="font-bold text-gray-900 text-lg mb-0.5">{request.user}</Text>
                    <Text className="text-sm text-gray-700 mb-1">{request.message}</Text>
                    <Text className="text-sm text-gray-600 font-medium">Offers: {request.skill}</Text>
                    <Text className="text-xs text-gray-400 mt-1">{request.time}</Text>
                  </View>
                </View>
                
                <View className="flex-row gap-3 pt-2 border-t border-gray-100">
                  <TouchableOpacity
                    onPress={() => handleDecline(request.id)}
                    className="flex-1 py-2 rounded-lg border border-gray-300 items-center justify-center bg-gray-50 flex-row gap-2"
                  >
                    <X color="#4b5563" size={16} />
                    <Text className="text-gray-700 font-medium">Decline</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleAccept(request.id, request.user)}
                    className="flex-1 py-2 rounded-lg items-center justify-center bg-blue-600 flex-row gap-2"
                  >
                    <Check color="white" size={16} />
                    <Text className="text-white font-medium">Accept</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View className="bg-white rounded-xl border border-gray-200 p-12 items-center justify-center">
            <UserPlus color="#d1d5db" size={64} className="mb-4" />
            <Text className="text-lg font-medium text-gray-900 mb-2">No pending requests</Text>
            <Text className="text-gray-600 text-center">When someone wants to learn from you or connect, you'll see it here.</Text>
          </View>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
}
