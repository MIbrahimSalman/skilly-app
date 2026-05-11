import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { ArrowLeft, Star, CheckCircle2 } from 'lucide-react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { AppButton } from '../../components/ui/AppButton';
import { DrawerParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';
import { useAuth } from '../../contexts/AuthContext';
import { submitRating } from '../../services/firebase/ratingService';
import { getAcceptedConnections, ConnectionRequest } from '../../services/firebase/requestService';
import { getUser } from '../../services/firebase/userService';
import { AppUser } from '../../types/models';

type NavigationProp = DrawerNavigationProp<DrawerParamList, 'RateUser'>;
type ScreenRouteProp = RouteProp<DrawerParamList, 'RateUser'>;

const ratingLabels = ["Poor", "Fair", "Good", "Very Good", "Excellent"];

export function RateUserScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRouteProp>();
  const { userId: initialUserId, sessionId } = route.params || {};

  const { user } = useAuth();
  
  const [selectedUserId, setSelectedUserId] = useState<string | null>(initialUserId || null);
  const [targetUser, setTargetUser] = useState<AppUser | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(false);
  const [connections, setConnections] = useState<ConnectionRequest[]>([]);
  const [isLoadingConnections, setIsLoadingConnections] = useState(true);
  
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Fetch connections if no initial user
  useEffect(() => {
    if (!initialUserId && user?.uid) {
      setIsLoadingConnections(true);
      getAcceptedConnections(user.uid).then(reqs => {
        setConnections(reqs);
        setIsLoadingConnections(false);
      });
    } else {
      setIsLoadingConnections(false);
    }
  }, [initialUserId, user?.uid]);

  // Fetch target user details when selected
  useEffect(() => {
    if (selectedUserId) {
      setIsLoadingUser(true);
      getUser(selectedUserId).then(u => {
        setTargetUser(u);
        setIsLoadingUser(false);
      });
    }
  }, [selectedUserId]);

  const handleSubmit = async () => {
    if (rating === 0) {
      ToastService.error('Rating required', 'Please select a star rating');
      return;
    }
    if (!user?.uid) return;

    setIsSubmitting(true);
    try {
      const skillRated = targetUser?.offeredSkills?.[0]?.title || 'General';
      await submitRating({
        sessionId: sessionId || '',
        fromUserId: user.uid,
        fromUserName: 'Anonymous User',
        toUserId: selectedUserId!,
        rating,
        comment,
        skill: skillRated,
      });
      setSubmitted(true);
      setTimeout(() => navigation.goBack(), 2000);
    } catch {
      ToastService.error('Submit failed', 'Could not submit your rating. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <ScreenWrapper>
        <View className="flex-1 justify-center items-center p-8">
          <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-4">
            <CheckCircle2 color="#16a34a" size={32} />
          </View>
          <Text className="text-2xl font-semibold mb-2 text-slate-900 text-center">Thank you!</Text>
          <Text className="text-gray-600 text-center mb-4">Your rating has been submitted anonymously and will be visible on their profile.</Text>
          <Text className="text-sm text-gray-500">Redirecting...</Text>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center mb-6">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-3">
            <ArrowLeft color="#4b5563" size={24} />
          </TouchableOpacity>
          <Text className="text-2xl font-semibold text-slate-900">Rate Your Experience</Text>
        </View>

        {!selectedUserId ? (
          <View className="bg-white rounded-xl border border-gray-200 p-6">
            <Text className="text-lg font-semibold text-gray-900 mb-4">Select someone to rate</Text>
            {isLoadingConnections ? (
              <Text className="text-gray-500 text-center py-4">Loading your connections...</Text>
            ) : connections.length === 0 ? (
              <Text className="text-gray-500 text-center py-4">You have no accepted connections to rate.</Text>
            ) : (
              connections.map(conn => {
                const otherUserId = conn.fromUserId === user?.uid ? conn.toUserId : conn.fromUserId;
                const otherUserName = conn.fromUserId === user?.uid ? "Connection" : conn.fromUserName; // We might not have toUserName, simplify
                return (
                  <TouchableOpacity
                    key={conn.id}
                    onPress={() => setSelectedUserId(otherUserId)}
                    className="flex-row items-center border border-gray-200 rounded-lg p-3 mb-3"
                  >
                    <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center mr-3">
                      <Text className="text-blue-600 font-bold">U</Text>
                    </View>
                    <Text className="font-medium text-slate-900 flex-1">User ID: {otherUserId.slice(0, 8)}...</Text>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        ) : (
          <View className="bg-white rounded-xl border border-gray-200 p-6">
            {isLoadingUser ? (
              <View className="items-center mb-8 py-4">
                <Text className="text-gray-500">Loading user info...</Text>
              </View>
            ) : (
              <View className="items-center mb-8">
                <Avatar initials={targetUser?.avatar || '??'} size="lg" />
                <Text className="font-medium text-lg mt-3 text-slate-900">{targetUser?.name || 'Unknown User'}</Text>
                <Text className="text-gray-600">{targetUser?.offeredSkills?.[0]?.title || 'Skill Exchange'}</Text>
              </View>
            )}

            <View className="mb-8">
            <Text className="text-lg font-semibold text-gray-900 mb-4 text-center">
              How was your experience? *
            </Text>
            <View className="flex-row justify-center gap-3 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity
                  key={star}
                  onPress={() => setRating(star)}
                  disabled={isSubmitting}
                >
                  <Star
                    color={star <= rating ? "#facc15" : "#d1d5db"}
                    fill={star <= rating ? "#facc15" : "transparent"}
                    size={44}
                  />
                </TouchableOpacity>
              ))}
            </View>

            {rating > 0 && (
              <View className={`py-3 px-6 rounded-xl items-center ${
                rating >= 4 ? 'bg-green-100 border border-green-400' :
                rating === 3 ? 'bg-yellow-100 border border-yellow-400' :
                'bg-red-100 border border-red-400'
              }`}>
                <Text className={`text-lg font-bold ${
                  rating >= 4 ? 'text-green-800' :
                  rating === 3 ? 'text-yellow-800' :
                  'text-red-800'
                }`}>
                  {ratingLabels[rating - 1]}
                </Text>
                <Text className="text-sm text-gray-700 mt-1">
                  {rating >= 4 ? "Great experience! 🎉" : rating === 3 ? "Good session 👍" : "We appreciate your honest feedback"}
                </Text>
              </View>
            )}
          </View>

          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Share your feedback (optional)
            </Text>
            <TextInput
              value={comment}
              onChangeText={setComment}
              multiline
              numberOfLines={4}
              maxLength={500}
              placeholder="What did you learn? How was the teaching style?"
              className="w-full bg-white border border-gray-300 rounded-lg p-4 text-gray-900"
              style={{ minHeight: 120, textAlignVertical: 'top' }}
            />
            <View className="flex-row justify-between mt-2">
              <Text className="text-xs text-gray-500">Feedback will be anonymous</Text>
              <Text className="text-xs text-gray-500">{comment.length}/500</Text>
            </View>
          </View>

          <View className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <Text className="text-sm text-blue-800">
              <Text className="font-bold">Reminder:</Text> Ratings are permanent and cannot be changed once submitted. Please rate honestly.
            </Text>
          </View>

          <AppButton 
            title={isSubmitting ? "Submitting..." : "Submit Rating"} 
            onPress={handleSubmit} 
            loading={isSubmitting}
            disabled={rating === 0} 
          />
        </View>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
}
