import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Star, Calendar, BookOpen, Users, Plus } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { DrawerParamList, TabParamList, HomeStackParamList } from '../../types/navigation';
import { useAuth } from '../../contexts/AuthContext';

// We need a composite navigation type since we can navigate to other tabs and drawer screens
type NavigationProp = NativeStackNavigationProp<HomeStackParamList> & DrawerNavigationProp<DrawerParamList>;

export function HomeScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();

  const exploreItems = [
    {
      id: 1,
      title: "Upcoming Sessions",
      icon: Calendar,
      bgColor: "bg-yellow-50",
      iconColor: "#ca8a04",
      onPress: () => navigation.navigate('Sessions'),
    },
    {
      id: 2,
      title: "Rating & Feedback",
      icon: Star,
      bgColor: "bg-pink-50",
      iconColor: "#db2777",
      onPress: () => navigation.navigate('Ratings'), // Wait, Ratings is in ProfileStack or Drawer. We have it in ProfileStack. Wait, maybe we should navigate to Profile -> Ratings, or add Ratings to Drawer. I'll navigate to AppTabs -> Profile -> Ratings.
    },
    {
      id: 3,
      title: "Content",
      icon: BookOpen,
      bgColor: "bg-blue-50",
      iconColor: "#2563eb",
      onPress: () => navigation.navigate('ContentLibrary'),
    },
    {
      id: 4,
      title: "Recommended Matches",
      icon: Users,
      bgColor: "bg-green-50",
      iconColor: "#16a34a",
      onPress: () => navigation.navigate('AppTabs', { screen: 'Search' }),
    },
  ];

  const handleRatingPress = () => {
    navigation.navigate('AppTabs', {
      screen: 'Profile',
      params: { screen: 'Ratings' }
    });
  };

  return (
    <ScreenWrapper className="relative">
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Welcome Section */}
        <View className="mb-6">
          <Text className="text-3xl font-bold text-gray-900">
            Welcome <Text className="text-yellow-500">Back!</Text>
          </Text>
        </View>

        {/* Hero Banner */}
        <LinearGradient
          colors={['#fde047', '#fef08a', '#fef9c3']} // yellow-300 to yellow-100
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="rounded-3xl p-6 mb-8 overflow-hidden shadow-sm"
        >
          <View className="z-10">
            <View className="bg-yellow-400 self-start px-3 py-1 rounded-full mb-3">
              <Text className="text-yellow-900 text-xs font-bold">JOIN NOW</Text>
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-1">LIVE SESSION</Text>
            <Text className="text-sm text-gray-800 mb-1">Share Skills & Learn Together</Text>
            <Text className="text-xs text-gray-700">In Real-Time</Text>
          </View>
          
          <View className="absolute right-0 bottom-0 w-32 h-32 opacity-20">
            <View className="w-full h-full bg-yellow-400 rounded-full translate-x-8 translate-y-8" />
          </View>
        </LinearGradient>

        {/* Explore Section */}
        <View className="mb-4">
          <Text className="text-xl font-bold text-gray-900 mb-4">Explore</Text>

          <View className="flex-row flex-wrap justify-between">
            {exploreItems.map((item) => {
              const Icon = item.icon;
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={item.id === 2 ? handleRatingPress : item.onPress}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 w-[48%] mb-4"
                >
                  <View className={`w-12 h-12 ${item.bgColor} rounded-xl items-center justify-center mb-3`}>
                    <Icon color={item.iconColor} size={24} />
                  </View>
                  <Text className="text-sm font-bold text-gray-900 leading-tight">
                    {item.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Floating Plus Button - Upload Content */}
      <TouchableOpacity
        onPress={() => navigation.navigate('UploadContent')}
        className="absolute bottom-6 right-6 z-50 w-14 h-14 bg-blue-600 rounded-full shadow-lg items-center justify-center active:bg-blue-700"
      >
        <Plus color="white" size={28} />
      </TouchableOpacity>
    </ScreenWrapper>
  );
}
