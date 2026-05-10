import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { Search as SearchIcon, Filter, Star, Users, X, Clock } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { SearchStackParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';

type NavigationProp = NativeStackNavigationProp<SearchStackParamList, 'SearchMain'>;

const searchResults = [
  {
    id: '1',
    name: "Emma Rodriguez",
    avatar: "ER",
    location: "San Francisco, CA",
    rating: 4.9,
    totalExchanges: 23,
    skill: "React Development",
    category: "Programming",
    proficiency: "Advanced",
    description: "Expert in React, Redux, and modern web development patterns",
  },
  {
    id: '2',
    name: "David Kim",
    avatar: "DK",
    location: "Seattle, WA",
    rating: 4.8,
    totalExchanges: 19,
    skill: "Guitar Lessons",
    category: "Music",
    proficiency: "Intermediate",
    description: "Acoustic and electric guitar, music theory basics",
  },
  {
    id: '3',
    name: "Sofia Martinez",
    avatar: "SM",
    location: "Austin, TX",
    rating: 5.0,
    totalExchanges: 31,
    skill: "French Language",
    category: "Language",
    proficiency: "Advanced",
    description: "Native speaker, conversational and business French",
  },
  {
    id: '4',
    name: "Ryan O'Connor",
    avatar: "RO",
    location: "Boston, MA",
    rating: 4.7,
    totalExchanges: 12,
    skill: "Photography",
    category: "Creative",
    proficiency: "Intermediate",
    description: "Portrait photography, lighting, and composition",
  },
];

const categories = ["All Categories", "Programming", "Language", "Music", "Creative", "Culinary", "Sports", "Business"];
const proficiencyLevels = ["All Levels", "Beginner", "Intermediate", "Advanced"];

export function SearchScreen() {
  const navigation = useNavigation<NavigationProp>();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedProficiency, setSelectedProficiency] = useState("All Levels");
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [recentSearches, setRecentSearches] = useState(["React Development", "Guitar Lessons", "French Language", "Photography"]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const filteredResults = searchResults.filter((result) => {
    const matchesSearch = searchQuery === "" || 
      result.skill.toLowerCase().includes(searchQuery.toLowerCase()) || 
      result.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All Categories" || result.category === selectedCategory;
    const matchesProficiency = selectedProficiency === "All Levels" || result.proficiency === selectedProficiency;
    
    return matchesSearch && matchesCategory && matchesProficiency;
  });

  const activeFiltersCount = (selectedCategory !== "All Categories" ? 1 : 0) + (selectedProficiency !== "All Levels" ? 1 : 0);

  const handleClearSearches = () => {
    setRecentSearches([]);
    setShowClearDialog(false);
    ToastService.success("Recent searches cleared");
  };

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <Text className="text-2xl font-semibold mb-4 text-slate-900">Search Skills</Text>

        <View className="relative mb-3 flex-row items-center bg-white border border-gray-300 rounded-lg pr-2 shadow-sm">
          <View className="pl-3">
            <SearchIcon color="#9ca3af" size={20} />
          </View>
          <TextInput
            className="flex-1 py-3 px-2 text-gray-900"
            placeholder="Search by skill or name..."
            placeholderTextColor="#9ca3af"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")} className="p-2">
              <X color="#9ca3af" size={16} />
            </TouchableOpacity>
          )}
        </View>

        <View className="mb-6 flex-row">
          <TouchableOpacity
            onPress={() => setShowFilters(!showFilters)}
            className="flex-row items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg"
          >
            <Filter color="#4b5563" size={16} />
            <Text className="text-gray-700 font-medium">Filters</Text>
            {activeFiltersCount > 0 && (
              <View className="bg-blue-600 rounded-full px-2 py-0.5 ml-1">
                <Text className="text-white text-xs font-bold">{activeFiltersCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {showFilters && (
          <View className="bg-white border border-gray-200 rounded-xl p-4 mb-6 shadow-sm">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="font-semibold text-slate-900">Filters</Text>
              <TouchableOpacity onPress={() => {
                setSelectedCategory("All Categories");
                setSelectedProficiency("All Levels");
              }}>
                <Text className="text-blue-600 font-medium text-sm">Clear all</Text>
              </TouchableOpacity>
            </View>

            <Text className="text-sm font-medium text-gray-700 mb-2">Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full mr-2 border ${
                    selectedCategory === cat ? 'bg-blue-600 border-blue-600' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <Text className={selectedCategory === cat ? 'text-white font-medium' : 'text-gray-700'}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text className="text-sm font-medium text-gray-700 mb-2">Proficiency Level</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {proficiencyLevels.map((prof) => (
                <TouchableOpacity
                  key={prof}
                  onPress={() => setSelectedProficiency(prof)}
                  className={`px-4 py-2 rounded-full mr-2 border ${
                    selectedProficiency === prof ? 'bg-blue-600 border-blue-600' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <Text className={selectedProficiency === prof ? 'text-white font-medium' : 'text-gray-700'}>{prof}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {!searchQuery && recentSearches.length > 0 && (
          <View className="bg-white rounded-xl border border-gray-200 p-4 mb-6 shadow-sm">
            <View className="flex-row justify-between items-center mb-4">
              <View className="flex-row items-center gap-2">
                <Clock color="#4b5563" size={20} />
                <Text className="font-semibold text-gray-900">Recent Searches</Text>
              </View>
              <TouchableOpacity onPress={() => setShowClearDialog(true)}>
                <Text className="text-blue-600 text-sm font-medium">Clear All</Text>
              </TouchableOpacity>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {recentSearches.map((search, idx) => (
                <View key={idx} className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2 mr-2 mb-2">
                  <TouchableOpacity onPress={() => setSearchQuery(search)} className="mr-2">
                    <Text className="text-sm text-gray-700">{search}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setRecentSearches(prev => prev.filter((_, i) => i !== idx))}>
                    <X color="#9ca3af" size={16} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}

        {!isLoading && (
          <Text className="text-sm text-gray-600 mb-4">
            {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''} found
          </Text>
        )}

        {isLoading ? (
          <View className="items-center py-8">
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : (
          <View>
            {filteredResults.map((result) => (
              <TouchableOpacity
                key={result.id}
                onPress={() => navigation.navigate('MatchDetail', { matchId: result.id })}
                className="bg-white rounded-xl border border-gray-200 p-4 mb-4 shadow-sm"
              >
                <View className="flex-row gap-3">
                  <Avatar initials={result.avatar} size="lg" />
                  <View className="flex-1">
                    <View className="flex-row justify-between items-start mb-1">
                      <View>
                        <Text className="font-semibold text-gray-900">{result.name}</Text>
                        <Text className="text-sm text-gray-500">{result.location}</Text>
                      </View>
                      <View className="bg-blue-100 px-2 py-1 rounded-full">
                        <Text className="text-xs text-blue-700 font-medium">{result.proficiency}</Text>
                      </View>
                    </View>
                    
                    <View className="mb-2">
                      <Text className="font-medium text-sm text-gray-800">{result.skill}</Text>
                      <Text className="text-sm text-gray-600 mt-1">{result.description}</Text>
                      <Text className="text-xs text-gray-400 mt-1">{result.category}</Text>
                    </View>

                    <View className="flex-row gap-4">
                      <View className="flex-row items-center gap-1">
                        <Star color="#facc15" size={14} fill="#facc15" />
                        <Text className="text-sm text-gray-600">{result.rating}</Text>
                      </View>
                      <View className="flex-row items-center gap-1">
                        <Users color="#6b7280" size={14} />
                        <Text className="text-sm text-gray-600">{result.totalExchanges} exchanges</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}

            {filteredResults.length === 0 && (
              <View className="items-center py-12">
                <SearchIcon color="#d1d5db" size={64} className="mb-4" />
                <Text className="text-lg font-medium text-gray-900 mb-2">No results found</Text>
                <Text className="text-gray-500 mb-4 text-center">Try adjusting your search or filters to find what you're looking for</Text>
                <TouchableOpacity onPress={() => {
                  setSearchQuery("");
                  setSelectedCategory("All Categories");
                  setSelectedProficiency("All Levels");
                }}>
                  <Text className="text-blue-600 font-medium">Clear all filters</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <ConfirmDialog
        visible={showClearDialog}
        title="Clear Recent Searches?"
        message={`Are you sure you want to clear all recent searches? This will remove all ${recentSearches.length} saved search items.`}
        confirmText="Clear All"
        onConfirm={handleClearSearches}
        onCancel={() => setShowClearDialog(false)}
      />
    </ScreenWrapper>
  );
}
