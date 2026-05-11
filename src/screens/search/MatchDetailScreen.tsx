import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator } from 'react-native';
import { ArrowLeft, Star, MapPin, Users, TrendingUp, Send, CheckCircle2, Flag } from 'lucide-react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { SearchStackParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';

import { getUser } from '../../services/firebase/userService';
import { getRatingsForUser, RatingDoc } from '../../services/firebase/ratingService';
import { sendRequest, checkExistingRequest } from '../../services/firebase/requestService';
import { useAuth } from '../../contexts/AuthContext';
import { AppUser } from '../../types/models';

type NavigationProp = NativeStackNavigationProp<SearchStackParamList, 'MatchDetail'>;
type ScreenRouteProp = RouteProp<SearchStackParamList, 'MatchDetail'>;

export function MatchDetailScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRouteProp>();
  const { matchId } = route.params;

  const { user: authUser } = useAuth();

  const [userDetail, setUserDetail] = useState<AppUser | null>(null);
  const [reviews, setReviews] = useState<RatingDoc[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);
  const [hasExistingRequest, setHasExistingRequest] = useState(false);

  useEffect(() => {
    if (matchId) {
      setIsLoading(true);
      Promise.all([
        getUser(matchId),
        getRatingsForUser(matchId),
        authUser?.uid ? checkExistingRequest(authUser.uid, matchId) : Promise.resolve(false)
      ]).then(([user, userReviews, requestExists]) => {
        if (user) {
          setUserDetail(user);
          setReviews(userReviews);
        }
        setHasExistingRequest(requestExists);
        setIsLoading(false);
      }).catch(() => {
        ToastService.error("Error", "Could not load profile details.");
        setIsLoading(false);
      });
    }
  }, [matchId, authUser?.uid]);

  const isConnected = hasExistingRequest || requestSent; // Simplified for now.

  const handleCloseModal = () => {
    if (requestMessage.trim().length > 0 && !requestSent) {
      setShowDiscardDialog(true);
    } else {
      setShowRequestModal(false);
      setRequestMessage("");
    }
  };

  const confirmDiscard = () => {
    setShowDiscardDialog(false);
    setShowRequestModal(false);
    setRequestMessage("");
  };

  const handleSendRequest = async () => {
    if (!userDetail || !authUser) return;
    if (!requestMessage.trim()) {
      ToastService.info("Add a personal message", "Including a message increases your chances of getting accepted!");
      return;
    }

    setIsSending(true);

    try {
      const skillToPractice = userDetail.offeredSkills?.[0]?.title || 'General Skill Exchange';
      await sendRequest(
        authUser.uid,
        matchId,
        requestMessage.trim(),
        skillToPractice,
        authUser.name || authUser.username
      );
      
      setIsSending(false);
      setRequestSent(true);
      setHasExistingRequest(true);
      ToastService.success("Connection request sent!", `${userDetail.name} has been notified and will respond soon.`);

      setTimeout(() => {
        setShowRequestModal(false);
        setRequestMessage("");
      }, 2000);
    } catch (error) {
      setIsSending(false);
      ToastService.error("Error", "Failed to send connection request. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <ScreenWrapper className="justify-center items-center">
        <ActivityIndicator size="large" color="#2563EB" />
      </ScreenWrapper>
    );
  }

  if (!userDetail) {
    return (
      <ScreenWrapper className="justify-center items-center px-6">
        <Text className="text-xl font-bold text-slate-900 mb-2">User not found</Text>
        <Text className="text-gray-600 text-center mb-6">The profile you're looking for doesn't exist or has been removed.</Text>
        <AppButton title="Go Back" onPress={() => navigation.goBack()} />
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View className="px-6 pt-6 pb-2">
          <TouchableOpacity onPress={() => navigation.goBack()} className="flex-row items-center gap-2 mb-4">
            <ArrowLeft color="#4b5563" size={20} />
            <Text className="text-gray-600 font-medium">Back</Text>
          </TouchableOpacity>
        </View>

        <View className="px-4">
          <View className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
            <View className="h-24 bg-blue-500" />
            <View className="px-6 pb-6">
              <View className="flex-row justify-between items-start -mt-12 mb-4">
                <View className="w-24 h-24 bg-blue-600 rounded-full border-4 border-white items-center justify-center">
                  <Text className="text-white font-bold text-2xl">{userDetail.avatar}</Text>
                </View>
                <View className="flex-row gap-2 mt-14">
                  {isConnected ? (
                    <View className="flex-row items-center gap-2 bg-green-100 px-4 py-2 rounded-lg border border-green-600">
                      <CheckCircle2 color="#16a34a" size={18} />
                      <Text className="text-green-800 font-bold text-sm">Connected</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={() => setShowRequestModal(true)}
                      className="flex-row items-center gap-2 bg-blue-600 px-4 py-2 rounded-lg"
                    >
                      <Send color="white" size={16} />
                      <Text className="text-white font-medium text-sm">Connect</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity className="p-2 border border-gray-300 rounded-lg">
                    <Flag color="#4b5563" size={20} />
                  </TouchableOpacity>
                </View>
              </View>

              <View className="mb-6">
                <Text className="text-2xl font-semibold mb-1 text-slate-900">{userDetail.name}</Text>
                <View className="flex-row flex-wrap gap-4 mb-3">
                  <View className="flex-row items-center gap-1">
                    <MapPin color="#4b5563" size={14} />
                    <Text className="text-sm text-gray-600">{userDetail.location}</Text>
                  </View>
                  <Text className="text-sm text-gray-600">Member since {userDetail.memberSince}</Text>
                </View>
                <Text className="text-gray-700 leading-relaxed">{userDetail.bio}</Text>
              </View>

              <View className="flex-row flex-wrap gap-6">
                <View className="flex-row items-center gap-2">
                  <View className="flex-row items-center gap-1">
                    <Star color="#eab308" size={18} fill="#eab308" />
                    <Text className="font-semibold text-yellow-500">{userDetail.rating.toFixed(1)}</Text>
                  </View>
                  <Text className="text-sm text-gray-600">Rating</Text>
                </View>
                <View className="flex-row items-center gap-2">
                  <View className="flex-row items-center gap-1">
                    <Users color="#2563eb" size={18} />
                    <Text className="font-semibold text-blue-600">{userDetail.totalExchanges}</Text>
                  </View>
                  <Text className="text-sm text-gray-600">Exchanges</Text>
                </View>
              </View>
            </View>
          </View>

          <View className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <Text className="font-semibold text-lg mb-4 text-slate-900">Skills Offered</Text>
            {userDetail.offeredSkills.map((skill, index) => (
              <View key={index} className={`pb-4 ${index !== userDetail.offeredSkills.length - 1 ? 'border-b border-gray-100 mb-4' : ''}`}>
                <View className="flex-row justify-between items-start mb-2">
                  <View className="flex-1">
                    <Text className="font-medium text-slate-900">{skill.title}</Text>
                    <Text className="text-sm text-gray-600">{skill.category}</Text>
                  </View>
                  <View className="bg-blue-100 px-3 py-1 rounded-full">
                    <Text className="text-xs text-blue-700 font-medium">{skill.proficiency}</Text>
                  </View>
                </View>
                <Text className="text-sm text-gray-700">{skill.description}</Text>
              </View>
            ))}
          </View>

          <View className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <Text className="font-semibold text-lg mb-4 text-slate-900">Skills Wanted</Text>
            <View className="flex-row flex-wrap gap-2">
              {userDetail.wantedSkills.map((skill, index) => (
                <View key={index} className="bg-gray-100 px-4 py-2 rounded-lg">
                  <Text className="font-medium text-sm text-slate-900">{skill.title}</Text>
                  <Text className="text-xs text-gray-600">{skill.category}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <Text className="font-semibold text-lg mb-4 text-slate-900">Reviews ({reviews.length})</Text>
            {reviews.length > 0 ? (
              reviews.map((review, index) => (
                <View key={review.id} className={`pb-4 ${index !== reviews.length - 1 ? 'border-b border-gray-100 mb-4' : ''}`}>
                  <View className="flex-row items-start gap-3">
                    <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                      <Text className="text-blue-600 font-semibold">{review.fromUserName.slice(0, 2).toUpperCase()}</Text>
                    </View>
                    <View className="flex-1">
                      <View className="flex-row justify-between items-start mb-1">
                        <View>
                          <Text className="font-medium text-sm text-slate-900">{review.fromUserName}</Text>
                          <Text className="text-xs text-gray-500">{review.createdAt.toLocaleDateString()}</Text>
                        </View>
                        <View className="flex-row">
                          {[...Array(review.rating)].map((_, i) => (
                            <Star key={i} color="#facc15" size={14} fill="#facc15" />
                          ))}
                        </View>
                      </View>
                      <Text className="text-sm text-gray-700 leading-relaxed mb-1">{review.comment}</Text>
                      <Text className="text-xs text-gray-500">For: {review.skill}</Text>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View className="py-4 items-center">
                <Text className="text-gray-500 text-sm">No reviews yet for this user.</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <Modal visible={showRequestModal} transparent animationType="fade">
        <View className="flex-1 bg-black/50 items-center justify-center p-4">
          <View className="bg-white rounded-xl w-full p-6">
            {requestSent ? (
              <View className="items-center py-4">
                <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-4">
                  <CheckCircle2 color="#16a34a" size={32} />
                </View>
                <Text className="text-xl font-semibold mb-2 text-slate-900">Request Sent!</Text>
                <Text className="text-gray-600 text-center">
                  {userDetail.name} will be notified and can accept or decline your request
                </Text>
              </View>
            ) : (
              <View>
                <Text className="text-xl font-semibold mb-2 text-slate-900">Send Connection Request</Text>
                <Text className="text-gray-600 mb-6 leading-relaxed">
                  Send a match request to <Text className="font-bold">{userDetail.name}</Text>. Including a personal message increases your acceptance chances!
                </Text>

                <View className="mb-6">
                  <View className="flex-row items-center gap-1 mb-2">
                    <Text className="font-medium text-gray-700">Introduction Message</Text>
                    <Text className="text-blue-600 text-sm">(Recommended)</Text>
                  </View>
                  <TextInput
                    multiline
                    numberOfLines={4}
                    value={requestMessage}
                    onChangeText={(val) => {
                      if (val.length <= 500) setRequestMessage(val);
                    }}
                    textAlignVertical="top"
                    placeholder="Hi! I'd love to learn React from you..."
                    className={`border rounded-lg p-3 min-h-[100px] text-gray-900 ${
                      requestMessage.length > 450 ? 'border-yellow-500 bg-yellow-50' : 
                      requestMessage.length > 0 ? 'border-green-500 bg-green-50' : 'border-gray-300'
                    }`}
                  />
                  <View className="flex-row justify-between items-center mt-2">
                    <Text className="text-xs text-gray-500 flex-1 mr-2">💡 Tip: Mention your experience and what you can offer</Text>
                    <Text className={`text-xs font-medium ${
                      requestMessage.length > 450 ? 'text-yellow-600' : 
                      requestMessage.length > 0 ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      {requestMessage.length}/500
                    </Text>
                  </View>
                </View>

                <View className="flex-row gap-3">
                  <AppButton
                    title="Cancel"
                    variant="secondary"
                    onPress={handleCloseModal}
                    disabled={isSending}
                    className="flex-1"
                  />
                  <AppButton
                    title={isSending ? "Sending..." : "Send Request"}
                    onPress={handleSendRequest}
                    loading={isSending}
                    className="flex-1"
                  />
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={showDiscardDialog}
        title="Discard changes?"
        message="You have unsaved changes in your message. Are you sure you want to discard them?"
        confirmText="Discard"
        cancelText="Keep Editing"
        onConfirm={confirmDiscard}
        onCancel={() => setShowDiscardDialog(false)}
      />
    </ScreenWrapper>
  );
}
