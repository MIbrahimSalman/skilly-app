import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Star, Award, ArrowLeft } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { ProfileStackParamList } from '../../types/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { getRatingsForUser, getGivenRatingsForUser, RatingDoc } from '../../services/firebase/ratingService';

type NavigationProp = NativeStackNavigationProp<ProfileStackParamList, 'Ratings'>;

export function RatingsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const [receivedRatings, setReceivedRatings] = useState<RatingDoc[]>([]);
  const [givenRatings, setGivenRatings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;
    
    setIsLoading(true);
    Promise.all([
      getRatingsForUser(user.uid),
      getGivenRatingsForUser(user.uid)
    ]).then(([received, given]) => {
      setReceivedRatings(received);
      setGivenRatings(given);
      setIsLoading(false);
    }).catch(() => {
      setIsLoading(false);
    });
  }, [user?.uid]);

  const averageRating = user?.rating ?? 0;
  const totalRatings = receivedRatings.length;

  const distribution = [5, 4, 3, 2, 1].map(stars => ({
    stars,
    count: receivedRatings.filter(r => Math.round(r.rating) === stars).length
  }));

  if (isLoading) {
    return (
      <ScreenWrapper>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563eb" />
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
          <Text className="text-2xl font-semibold text-slate-900">Ratings & Reviews</Text>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 p-6 mb-6 shadow-sm">
          <View className="flex-row items-start gap-6 mb-6">
            <View className="items-center">
              <Text className="text-5xl font-bold text-gray-900 mb-1">{averageRating.toFixed(1)}</Text>
              <View className="flex-row items-center mb-1">
                {[1, 2, 3, 4, 5].map((star) => (
                   <Star
                     key={star}
                     color={star <= Math.round(averageRating) ? "#facc15" : "#d1d5db"}
                     fill={star <= Math.round(averageRating) ? "#facc15" : "transparent"}
                     size={20}
                   />
                ))}
              </View>
              <Text className="text-sm text-gray-600">{totalRatings} review{totalRatings !== 1 ? 's' : ''}</Text>
            </View>
 
            <View className="flex-1">
              {distribution.map((item) => (
                <View key={item.stars} className="flex-row items-center gap-2 mb-1.5">
                  <View className="flex-row items-center gap-1 w-8 justify-end">
                    <Text className="text-sm text-gray-700">{item.stars}</Text>
                    <Star color="#facc15" fill="#facc15" size={12} />
                  </View>
                  <View className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <View 
                      className="h-full bg-yellow-400" 
                      style={{ width: totalRatings > 0 ? `${(item.count / totalRatings) * 100}%` : '0%' }} 
                    />
                  </View>
                  <Text className="text-xs text-gray-600 w-4 text-right">{item.count}</Text>
                </View>
              ))}
            </View>
          </View>
 
          {averageRating >= 4.5 && (
            <View className="flex-row items-center justify-center gap-2 p-4 bg-blue-50 rounded-lg">
              <Award color="#2563eb" size={20} />
              <Text className="text-sm text-blue-800 font-medium text-center">
                Great work! You have an exceptional rating.
              </Text>
            </View>
          )}
        </View>
 
        <View className="mb-6">
          <Text className="font-semibold text-slate-900 text-lg mb-4">Received Reviews</Text>
          <View className="space-y-3">
            {receivedRatings.length > 0 ? (
              receivedRatings.map((review) => (
                <View key={review.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm mb-3">
                  <View className="flex-row items-start gap-3">
                    <Avatar initials={review.fromUserName.slice(0, 2).toUpperCase()} size="md" />
                    <View className="flex-1">
                      <View className="flex-row justify-between items-start mb-1">
                        <View>
                          <Text className="font-medium text-slate-900">{review.fromUserName}</Text>
                          <Text className="text-xs text-gray-500">{review.createdAt.toLocaleDateString()}</Text>
                        </View>
                        <View className="flex-row items-center">
                          {[...Array(review.rating)].map((_, i) => (
                            <Star key={i} color="#facc15" fill="#facc15" size={14} />
                          ))}
                        </View>
                      </View>
                      <Text className="text-sm text-gray-700 mb-2 leading-tight">{review.comment}</Text>
                      <View className="bg-gray-100 self-start px-2 py-1 rounded-full">
                        <Text className="text-xs text-gray-700 font-medium">{review.skill}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View className="bg-white rounded-xl border border-gray-200 p-6 items-center">
                <Text className="text-gray-500">No reviews received yet.</Text>
              </View>
            )}
          </View>
        </View>
 
        <View className="mb-6">
          <Text className="font-semibold text-slate-900 text-lg mb-4">Given Reviews</Text>
          <View className="space-y-3">
            {givenRatings.length > 0 ? (
              givenRatings.map((review) => (
                <View key={review.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm mb-3">
                  <View className="flex-row items-start gap-3">
                    <Avatar initials={(review.toUserName || '??').slice(0, 2).toUpperCase()} size="md" />
                    <View className="flex-1">
                      <View className="flex-row justify-between items-start mb-1">
                        <View>
                          <Text className="font-medium text-slate-900">{review.toUserName || 'Unknown'}</Text>
                          <Text className="text-xs text-gray-500">{review.createdAt.toLocaleDateString()}</Text>
                        </View>
                        <View className="flex-row items-center">
                          {[...Array(review.rating)].map((_, i) => (
                            <Star key={i} color="#facc15" fill="#facc15" size={14} />
                          ))}
                        </View>
                      </View>
                      <Text className="text-sm text-gray-700 mb-2 leading-tight">{review.comment}</Text>
                      <View className="bg-gray-100 self-start px-2 py-1 rounded-full">
                        <Text className="text-xs text-gray-700 font-medium">{review.skill}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View className="bg-white rounded-xl border border-gray-200 p-6 items-center">
                <Text className="text-gray-500">No reviews given yet.</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}
