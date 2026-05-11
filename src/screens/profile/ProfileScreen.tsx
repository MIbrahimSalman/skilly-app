import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Star, MapPin, Calendar, Award, Edit2, Settings, LogOut, BadgeCheck } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ProfileStackParamList, DrawerParamList } from '../../types/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { AppUser } from '../../types/models';
import { getUser } from '../../services/firebase/userService';
import { getRatingsForUser, RatingDoc } from '../../services/firebase/ratingService';

type NavigationProp = NativeStackNavigationProp<ProfileStackParamList, 'ProfileMain'> & DrawerNavigationProp<DrawerParamList>;

export function ProfileScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { signOut, user: authUser } = useAuth();

  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [recentReviews, setRecentReviews] = useState<RatingDoc[]>([]);
  const [isReviewsLoading, setIsReviewsLoading] = useState(true);

  // Fetch real reviews for the current user
  useEffect(() => {
    if (authUser?.uid) {
      setIsReviewsLoading(true);
      getRatingsForUser(authUser.uid).then((reviews) => {
        // Just take the first 3 for the profile summary
        setRecentReviews(reviews.slice(0, 3));
        setIsReviewsLoading(false);
      }).catch(() => {
        setIsReviewsLoading(false);
      });
    }
  }, [authUser?.uid]);

  const displayProfile = authUser;

  const handleSignOut = async () => {
    setShowSignOutConfirm(false);
    await signOut();
  };

  const p = displayProfile;

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View className="px-4 pt-6">
          <View className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
            <View className="h-24 bg-blue-500" />
            <View className="px-6 pb-6">
              <View className="flex-row justify-between items-start -mt-12 mb-4">
                <View className="w-24 h-24 bg-orange-400 rounded-full border-4 border-white items-center justify-center">
                  <Text className="text-white font-bold text-2xl">{p?.avatar || '??'}</Text>
                </View>
                <View className="flex-row gap-2 mt-14">
                  <TouchableOpacity
                    onPress={() => navigation.navigate('EditProfile')}
                    className="flex-row items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <Edit2 color="#4b5563" size={16} />
                    <Text className="text-gray-700 font-medium text-sm">Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    onPress={() => navigation.navigate('Settings')}
                    className="p-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <Settings color="#4b5563" size={20} />
                  </TouchableOpacity>
                </View>
              </View>

              <View className="mb-4">
                <View className="flex-row items-center gap-2 mb-1">
                  <Text className="text-2xl font-semibold text-slate-900">{p?.name}</Text>
                  <BadgeCheck color="#3b82f6" size={24} />
                </View>
                <View className="flex-row flex-wrap gap-4 mb-3">
                  <View className="flex-row items-center gap-1">
                    <MapPin color="#4b5563" size={14} />
                    <Text className="text-sm text-gray-600">{p?.location || 'Unknown location'}</Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <Calendar color="#4b5563" size={14} />
                    <Text className="text-sm text-gray-600">Member since {p?.memberSince || '2025'}</Text>
                  </View>
                </View>
                <Text className="text-gray-700 leading-relaxed">{p?.bio}</Text>
              </View>

              <View className="flex-row gap-6">
                <View className="flex-row items-center gap-2">
                  <View className="flex-row items-center gap-1 text-yellow-500">
                    <Star color="#eab308" size={18} fill="#eab308" />
                    <Text className="font-semibold text-yellow-500">{p?.rating?.toFixed(1)}</Text>
                  </View>
                  <Text className="text-sm text-gray-600">Rating</Text>
                </View>
                <View className="flex-row items-center gap-2">
                  <View className="flex-row items-center gap-1">
                    <Award color="#2563eb" size={18} />
                    <Text className="font-semibold text-blue-600">{p?.totalExchanges}</Text>
                  </View>
                  <Text className="text-sm text-gray-600">Exchanges</Text>
                </View>
              </View>
            </View>
          </View>

          <View className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <Text className="font-semibold text-lg mb-4 text-slate-900">Skills I Offer</Text>
            {p?.offeredSkills?.map((skill, index) => (
              <View key={index} className={`pb-4 ${index !== (p?.offeredSkills?.length ?? 0) - 1 ? 'border-b border-gray-100 mb-4' : ''}`}>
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
            <Text className="font-semibold text-lg mb-4 text-slate-900">Skills I Want to Learn</Text>
            <View className="flex-row flex-wrap gap-2">
              {p?.wantedSkills?.map((skill, index) => (
                <View key={index} className="bg-gray-100 px-4 py-2 rounded-lg">
                  <Text className="font-medium text-sm text-slate-900">{skill.title}</Text>
                  <Text className="text-xs text-gray-600">{skill.category}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <Text className="font-semibold text-lg mb-4 text-slate-900">Weekly Availability</Text>
            {p?.availability && Object.entries(p.availability).map(([day, times]) => (
              <View key={day} className="flex-row items-start mb-3">
                <Text className="w-24 font-medium text-sm text-gray-700 mt-1">{day}</Text>
                <View className="flex-1 flex-row flex-wrap gap-2">
                  {times.map((time, idx) => (
                    <View key={idx} className="bg-green-50 px-3 py-1 rounded-lg">
                      <Text className="text-sm text-green-700">{time}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>

          <View className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="font-semibold text-lg text-slate-900">Reviews ({recentReviews.length})</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Ratings')}>
                <Text className="text-blue-600 font-medium text-sm">View all</Text>
              </TouchableOpacity>
            </View>
            {isReviewsLoading ? (
               <View className="py-4 items-center">
                 <Text className="text-gray-500 text-sm">Loading reviews...</Text>
               </View>
            ) : recentReviews.length > 0 ? (
              recentReviews.map((review, index) => (
                <View key={review.id} className={`pb-4 ${index !== recentReviews.length - 1 ? 'border-b border-gray-100 mb-4' : ''}`}>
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
                <Text className="text-gray-500 text-sm">No reviews yet.</Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            onPress={() => setShowSignOutConfirm(true)}
            className="w-full flex-row items-center justify-center gap-2 bg-white border border-red-300 py-4 rounded-xl shadow-sm mb-4"
          >
            <LogOut color="#dc2626" size={20} />
            <Text className="text-red-600 font-bold text-lg">Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showSignOutConfirm}
        title="Sign Out"
        message="You will be redirected to the login page. You can sign back in anytime with your credentials."
        confirmText="Sign Out"
        cancelText="Cancel"
        onConfirm={handleSignOut}
        onCancel={() => setShowSignOutConfirm(false)}
      />
    </ScreenWrapper>
  );
}
