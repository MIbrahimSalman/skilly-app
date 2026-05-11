import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { UserPlus, ArrowLeft, Check, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { DrawerParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';
import { useAuth } from '../../contexts/AuthContext';
import {
  subscribeToIncomingRequests,
  updateRequestStatus,
  ConnectionRequest,
} from '../../services/firebase/requestService';

type NavigationProp = DrawerNavigationProp<DrawerParamList, 'ConnectionRequests'>;

function timeAgo(date: Date): string {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function ConnectionRequestsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const [requests, setRequests] = useState<ConnectionRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribe = subscribeToIncomingRequests(user.uid, (data) => {
      setRequests(data);
      setIsLoading(false);
    });

    return unsubscribe;
  }, [user?.uid]);

  const handleAccept = async (req: ConnectionRequest) => {
    setProcessingId(req.id);
    try {
      await updateRequestStatus(req.id, 'accepted', req.fromUserId, user?.uid);
      ToastService.success('Connection accepted', `You are now connected with ${req.fromUserName}`);
    } catch {
      ToastService.error('Failed to accept', 'Please try again');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDecline = async (req: ConnectionRequest) => {
    setProcessingId(req.id);
    try {
      await updateRequestStatus(req.id, 'declined');
      ToastService.info('Connection declined');
    } catch {
      ToastService.error('Failed to decline', 'Please try again');
    } finally {
      setProcessingId(null);
    }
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

        {isLoading ? (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : requests.length > 0 ? (
          <View className="space-y-4">
            {requests.map((request) => (
              <View key={request.id} className="bg-white rounded-xl border border-gray-200 p-4 mb-4 shadow-sm">
                <View className="flex-row items-start gap-3 mb-3">
                  <Avatar initials={request.fromUserAvatar} size="lg" />
                  <View className="flex-1">
                    <Text className="font-bold text-gray-900 text-lg mb-0.5">{request.fromUserName}</Text>
                    <Text className="text-sm text-gray-700 mb-1">{request.message}</Text>
                    <Text className="text-sm text-gray-600 font-medium">Offers: {request.skill}</Text>
                    <Text className="text-xs text-gray-400 mt-1">{timeAgo(request.createdAt)}</Text>
                  </View>
                </View>

                <View className="flex-row gap-3 pt-2 border-t border-gray-100">
                  <TouchableOpacity
                    onPress={() => handleDecline(request)}
                    disabled={processingId === request.id}
                    className="flex-1 py-2 rounded-lg border border-gray-300 items-center justify-center bg-gray-50 flex-row gap-2"
                  >
                    <X color="#4b5563" size={16} />
                    <Text className="text-gray-700 font-medium">Decline</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleAccept(request)}
                    disabled={processingId === request.id}
                    className="flex-1 py-2 rounded-lg items-center justify-center bg-blue-600 flex-row gap-2"
                  >
                    {processingId === request.id ? (
                      <ActivityIndicator size="small" color="white" />
                    ) : (
                      <>
                        <Check color="white" size={16} />
                        <Text className="text-white font-medium">Accept</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View className="bg-white rounded-xl border border-gray-200 p-12 items-center justify-center">
            <UserPlus color="#d1d5db" size={64} />
            <Text className="text-lg font-medium text-gray-900 mb-2 mt-4">No pending requests</Text>
            <Text className="text-gray-600 text-center">When someone wants to connect, you'll see it here.</Text>
          </View>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
}
