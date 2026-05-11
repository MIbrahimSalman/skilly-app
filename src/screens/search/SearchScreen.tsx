import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { Search as SearchIcon, Filter, Star, Users, X, Clock } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Avatar } from '../../components/ui/Avatar';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { SearchStackParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';
import { searchUsers, SearchResult } from '../../services/firebase/searchService';
import { useAuth } from '../../contexts/AuthContext';

type NavigationProp = NativeStackNavigationProp<SearchStackParamList, 'SearchMain'>;

const RECENT_KEY = '@skilly_recent_searches';
const categories = ['All Categories', 'Programming', 'Language', 'Music', 'Creative', 'Culinary', 'Sports', 'Business'];
const proficiencyLevels = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];

export function SearchScreen() {
  const navigation = useNavigation<NavigationProp>();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedProficiency, setSelectedProficiency] = useState('All Levels');
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [results, setResults] = useState<SearchResult[]>([]);

  // Restore recent searches from AsyncStorage
  useEffect(() => {
    AsyncStorage.getItem(RECENT_KEY).then((val) => {
      if (val) setRecentSearches(JSON.parse(val));
    });
  }, []);

  const { user } = useAuth();
  
  // Debounced Firestore fetch on filter/query change
  useEffect(() => {
    const timer = setTimeout(() => fetchResults(), 400);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, selectedProficiency, user?.uid]);

  const fetchResults = async () => {
    setIsLoading(true);
    try {
      const data = await searchUsers({
        query: searchQuery || undefined,
        category: selectedCategory === 'All Categories' ? undefined : selectedCategory,
        proficiency: selectedProficiency === 'All Levels' ? undefined : selectedProficiency,
      });
      // Filter out the current user
      const filtered = user?.uid ? data.filter(u => u.uid !== user.uid) : data;
      setResults(filtered);
    } catch {
      ToastService.error('Search failed', 'Could not load results. Check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const saveRecentSearch = async (term: string) => {
    if (!term.trim() || recentSearches.includes(term.trim())) return;
    const updated = [term.trim(), ...recentSearches].slice(0, 8);
    setRecentSearches(updated);
    await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  };

  const handleClearSearches = async () => {
    setRecentSearches([]);
    await AsyncStorage.removeItem(RECENT_KEY);
    setShowClearDialog(false);
    ToastService.success('Recent searches cleared');
  };

  const activeFiltersCount =
    (selectedCategory !== 'All Categories' ? 1 : 0) +
    (selectedProficiency !== 'All Levels' ? 1 : 0);

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <Text className="text-2xl font-semibold mb-4 text-slate-900">Search Skills</Text>

        {/* Search Input */}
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
            onSubmitEditing={() => saveRecentSearch(searchQuery)}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} className="p-2">
              <X color="#9ca3af" size={16} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter toggle */}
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

        {/* Filter panel */}
        {showFilters && (
          <View className="bg-white border border-gray-200 rounded-xl p-4 mb-6 shadow-sm">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="font-semibold text-slate-900">Filters</Text>
              <TouchableOpacity onPress={() => { setSelectedCategory('All Categories'); setSelectedProficiency('All Levels'); }}>
                <Text className="text-blue-600 font-medium text-sm">Clear all</Text>
              </TouchableOpacity>
            </View>

            <Text className="text-sm font-medium text-gray-700 mb-2">Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full mr-2 border ${selectedCategory === cat ? 'bg-blue-600 border-blue-600' : 'bg-gray-50 border-gray-200'}`}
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
                  className={`px-4 py-2 rounded-full mr-2 border ${selectedProficiency === prof ? 'bg-blue-600 border-blue-600' : 'bg-gray-50 border-gray-200'}`}
                >
                  <Text className={selectedProficiency === prof ? 'text-white font-medium' : 'text-gray-700'}>{prof}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Recent searches */}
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

        {/* Results count */}
        {!isLoading && (
          <Text className="text-sm text-gray-600 mb-4">
            {results.length} result{results.length !== 1 ? 's' : ''} found
          </Text>
        )}

        {/* Results list */}
        {isLoading ? (
          <View className="items-center py-8">
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : (
          <View>
            {results.map((result, idx) => (
              <TouchableOpacity
                key={`${result.uid}-${idx}`}
                onPress={() => navigation.navigate('MatchDetail', { matchId: result.uid })}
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
                        <Text className="text-sm text-gray-600">{result.rating.toFixed(1)}</Text>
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

            {results.length === 0 && (
              <View className="items-center py-12">
                <SearchIcon color="#d1d5db" size={64} />
                <Text className="text-lg font-medium text-gray-900 mb-2 mt-4">No results found</Text>
                <Text className="text-gray-500 mb-4 text-center">
                  Try adjusting your search or filters to find what you're looking for
                </Text>
                <TouchableOpacity onPress={() => { setSearchQuery(''); setSelectedCategory('All Categories'); setSelectedProficiency('All Levels'); }}>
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
        message={`Are you sure you want to clear all ${recentSearches.length} saved search items?`}
        confirmText="Clear All"
        onConfirm={handleClearSearches}
        onCancel={() => setShowClearDialog(false)}
      />
    </ScreenWrapper>
  );
}
