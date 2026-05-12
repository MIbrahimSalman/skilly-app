import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { UserPlus, Check, X, Search } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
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

// Deterministic gradient colors based on avatar initials
function getAvatarColors(initials: string): [string, string] {
  const palettes: [string, string][] = [
    ['#60a5fa', '#a855f7'], // blue → purple
    ['#34d399', '#3b82f6'], // green → blue
    ['#f59e0b', '#ef4444'], // amber → red
    ['#ec4899', '#8b5cf6'], // pink → violet
    ['#06b6d4', '#3b82f6'], // cyan → blue
  ];
  const idx = initials.charCodeAt(0) % palettes.length;
  return palettes[idx];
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
      await updateRequestStatus(req.id, 'accepted', req.fromUserId, user?.uid, user?.name ?? user?.username);
      ToastService.success('Connection accepted! 🎉', `You are now connected with ${req.fromUserName}. Start messaging!`);
    } catch {
      ToastService.error('Failed to accept', 'Please try again');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDecline = async (req: ConnectionRequest) => {
    setProcessingId(req.id);
    try {
      await updateRequestStatus(req.id, 'declined', req.fromUserId, user?.uid, user?.name ?? user?.username);
      ToastService.info('Connection declined', `${req.fromUserName} has been notified.`);
    } catch {
      ToastService.error('Failed to decline', 'Please try again');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header with back button */}
        <View className="flex-row items-center mb-6">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-3 p-1">
            <X color="#4b5563" size={22} />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-2xl font-semibold text-slate-900">Connection Requests</Text>
            <Text className="text-gray-600 text-sm">
              {isLoading ? 'Loading...' : `${requests.length} pending request${requests.length !== 1 ? 's' : ''}`}
            </Text>
          </View>
        </View>

        {isLoading ? (
          <View className="items-center py-16">
            <ActivityIndicator size="large" color="#2563EB" />
            <Text className="text-gray-500 mt-4">Loading requests...</Text>
          </View>
        ) : requests.length > 0 ? (
          <View>
            {requests.map((request) => {
              const [fromColor, toColor] = getAvatarColors(request.fromUserAvatar);
              const isProcessing = processingId === request.id;

              return (
                <View
                  key={request.id}
                  className="bg-white rounded-xl border-2 border-gray-200 p-4 mb-4 shadow-sm"
                >
                  {/* Top row: Avatar + name + time */}
                  <View className="flex-row items-start gap-3 mb-3">
                    {/* Gradient avatar */}
                    <View
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 28,
                        backgroundColor: fromColor,
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Text style={{ color: '#ffffff', fontWeight: '700', fontSize: 18 }}>
                        {request.fromUserAvatar}
                      </Text>
                    </View>

                    <View className="flex-1">
                      <View className="flex-row items-start justify-between mb-1">
                        <View>
                          <Text className="font-bold text-gray-900 text-base">{request.fromUserName}</Text>
                          <Text className="text-xs text-gray-500">{timeAgo(request.createdAt)}</Text>
                        </View>
                      </View>

                      {/* Skill exchange pills */}
                      <View className="flex-row items-center gap-2 flex-wrap">
                        <View className="bg-green-100 px-2 py-1 rounded-full">
                          <Text className="text-xs text-green-800 font-medium">Offers: {request.skill}</Text>
                        </View>
                        {request.wantedSkill ? (
                          <>
                            <Text className="text-gray-400 text-xs">→</Text>
                            <View className="bg-purple-100 px-2 py-1 rounded-full">
                              <Text className="text-xs text-purple-800 font-medium">Wants: {request.wantedSkill}</Text>
                            </View>
                          </>
                        ) : null}
                      </View>
                    </View>
                  </View>

                  {/* Quoted message bubble */}
                  {request.message ? (
                    <View className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                      <Text className="text-sm text-gray-800 italic">"{request.message}"</Text>
                    </View>
                  ) : null}

                  {/* Action buttons — Accept | Decline | View Profile */}
                  <View className="flex-row gap-2 flex-wrap">
                    <TouchableOpacity
                      onPress={() => handleAccept(request)}
                      disabled={isProcessing}
                      className="flex-row items-center gap-1.5 bg-green-600 px-4 py-2 rounded-lg active:bg-green-700"
                    >
                      {isProcessing ? (
                        <ActivityIndicator size="small" color="white" />
                      ) : (
                        <>
                          <Check color="white" size={16} />
                          <Text className="text-white font-bold text-sm">Accept</Text>
                        </>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleDecline(request)}
                      disabled={isProcessing}
                      className="flex-row items-center gap-1.5 border-2 border-red-300 bg-white px-4 py-2 rounded-lg active:bg-red-50"
                    >
                      <X color="#b91c1c" size={16} />
                      <Text className="text-red-700 font-medium text-sm">Decline</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => {
                        // Navigate to Search tab → MatchDetail from HomeStack context
                        const parent = (navigation as any).getParent?.();
                        if (parent) {
                          parent.navigate('Search', {
                            screen: 'MatchDetail',
                            params: { matchId: request.fromUserId },
                          });
                        }
                      }}
                      disabled={isProcessing}
                      className="flex-row items-center gap-1.5 border-2 border-blue-300 bg-white px-4 py-2 rounded-lg active:bg-blue-50"
                    >
                      <Text className="text-blue-700 font-medium text-sm">View Profile</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View className="bg-white rounded-xl border border-gray-200 p-12 items-center justify-center">
            <UserPlus color="#d1d5db" size={64} />
            <Text className="text-lg font-medium text-gray-900 mb-2 mt-4">No connection requests</Text>
            <Text className="text-gray-600 text-center mb-6">
              You're all caught up! New connection requests will appear here.
            </Text>
            <TouchableOpacity
              onPress={() => {
                const parent = (navigation as any).getParent?.();
                if (parent) parent.navigate('Search');
              }}
              className="bg-blue-600 px-6 py-3 rounded-lg flex-row items-center gap-2 active:bg-blue-700"
            >
              <Search color="white" size={18} />
              <Text className="text-white font-bold">Find New Matches</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
}
