import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Star, Award, ArrowLeft } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { ProfileStackParamList } from '../../types/navigation';

type NavigationProp = NativeStackNavigationProp<ProfileStackParamList, 'Ratings'>;

const receivedRatings = [
  { id: '1', rating: 5, date: "2 weeks ago", comment: "Alex is an amazing teacher! Very patient and knowledgeable about web development. Learned so much in our sessions.", skill: "Web Development" },
  { id: '2', rating: 5, date: "1 month ago", comment: "Great Spanish lessons! Alex made learning fun and practical. Highly recommend for anyone wanting to learn Spanish.", skill: "Spanish Language" },
  { id: '3', rating: 4, date: "2 months ago", comment: "Really helpful photography tips and techniques. Would definitely exchange skills again!", skill: "Photography" },
];

const givenRatings = [
  { id: '1', to: "Sarah Chen", avatar: "SC", rating: 5, date: "2 weeks ago", comment: "Excellent Python teacher. Clear explanations and very helpful examples.", skill: "Python Programming" },
  { id: '2', to: "James Wilson", avatar: "JW", rating: 5, date: "3 weeks ago", comment: "Great guitar instructor! Very patient and encouraging.", skill: "Guitar Basics" },
];

const ratingDistribution = [
  { stars: 5, count: 12 },
  { stars: 4, count: 4 },
  { stars: 3, count: 2 },
  { stars: 2, count: 0 },
  { stars: 1, count: 0 },
];

export function RatingsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const averageRating = 4.8;
  const totalRatings = receivedRatings.length; // usually more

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
              <Text className="text-5xl font-bold text-gray-900 mb-1">{averageRating}</Text>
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
              <Text className="text-sm text-gray-600">18 reviews</Text>
            </View>

            <View className="flex-1">
              {ratingDistribution.map((item) => (
                <View key={item.stars} className="flex-row items-center gap-2 mb-1.5">
                  <View className="flex-row items-center gap-1 w-8 justify-end">
                    <Text className="text-sm text-gray-700">{item.stars}</Text>
                    <Star color="#facc15" fill="#facc15" size={12} />
                  </View>
                  <View className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <View 
                      className="h-full bg-yellow-400" 
                      style={{ width: `${(item.count / 18) * 100}%` }} 
                    />
                  </View>
                  <Text className="text-xs text-gray-600 w-4 text-right">{item.count}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className="flex-row items-center justify-center gap-2 p-4 bg-blue-50 rounded-lg">
            <Award color="#2563eb" size={20} />
            <Text className="text-sm text-blue-800 font-medium text-center">
              Great work! Your rating is higher than 85% of users.
            </Text>
          </View>
        </View>

        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="font-semibold text-slate-900 text-lg">Received Reviews</Text>
            <View className="bg-blue-50 px-2 py-1 rounded-lg">
              <Text className="text-[10px] text-blue-800 font-bold uppercase">Anonymous</Text>
            </View>
          </View>
          
          <View className="space-y-3">
            {receivedRatings.map((review) => (
              <View key={review.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm mb-3">
                <View className="flex-row items-start gap-3">
                  <Avatar initials="?" size="md" />
                  <View className="flex-1">
                    <View className="flex-row justify-between items-start mb-1">
                      <View>
                        <Text className="font-medium text-gray-700">Anonymous User</Text>
                        <Text className="text-xs text-gray-500">{review.date}</Text>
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
            ))}
          </View>
        </View>

        <View className="mb-6">
          <Text className="font-semibold text-slate-900 text-lg mb-4">Given Reviews</Text>
          <View className="space-y-3">
            {givenRatings.map((review) => (
              <View key={review.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm mb-3">
                <View className="flex-row items-start gap-3">
                  <Avatar initials={review.avatar} size="md" />
                  <View className="flex-1">
                    <View className="flex-row justify-between items-start mb-1">
                      <View>
                        <Text className="font-medium text-slate-900">{review.to}</Text>
                        <Text className="text-xs text-gray-500">{review.date}</Text>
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
            ))}
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}
