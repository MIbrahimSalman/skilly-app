import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Search as SearchIcon, Filter, Star, Users, X, Clock, AlertTriangle } from "lucide-react";
import { SearchableSelect } from "../ui/SearchableSelect";
import { ScrollToTop } from "../ui/ScrollToTop";
import { SkeletonList } from "../ui/Skeleton";
import { toast } from "sonner";

export function Search() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedProficiency, setSelectedProficiency] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [recentSearches, setRecentSearches] = useState([
    "React Development",
    "Guitar Lessons",
    "French Language",
    "Photography"
  ]);

  useEffect(() => {
    // Simulate initial data loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const categories = [
    "All Categories",
    "Programming",
    "Language",
    "Music",
    "Creative",
    "Culinary",
    "Sports",
    "Business",
  ];

  const proficiencyLevels = ["All Levels", "Beginner", "Intermediate", "Advanced"];

  const searchResults = [
    {
      id: 1,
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
      id: 2,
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
      id: 3,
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
      id: 4,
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

  const filteredResults = searchResults.filter((result) => {
    const matchesSearch =
      searchQuery === "" ||
      result.skill.toLowerCase().includes(searchQuery.toLowerCase()) ||
      result.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      !selectedCategory || selectedCategory === "All Categories" || result.category === selectedCategory;
    const matchesProficiency =
      !selectedProficiency ||
      selectedProficiency === "All Levels" ||
      result.proficiency === selectedProficiency;
    return matchesSearch && matchesCategory && matchesProficiency;
  });

  const activeFiltersCount =
    (selectedCategory && selectedCategory !== "All Categories" ? 1 : 0) +
    (selectedProficiency && selectedProficiency !== "All Levels" ? 1 : 0);

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <ScrollToTop />
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-4">Search Skills</h1>

        <div className="relative mb-3">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Search by skill or name..."
          />
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Filter className="w-4 h-4" />
          Filters
          {activeFiltersCount > 0 && (
            <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
              {activeFiltersCount}
            </span>
          )}
        </button>

        {showFilters && (
          <div className="mt-3 bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">Filters</h3>
              <button
                onClick={() => {
                  setSelectedCategory("");
                  setSelectedProficiency("");
                }}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                Clear all
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <SearchableSelect
                  options={categories}
                  value={selectedCategory}
                  onChange={(value) => setSelectedCategory(value)}
                  placeholder="All Categories"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Proficiency Level
                </label>
                <SearchableSelect
                  options={proficiencyLevels}
                  value={selectedProficiency}
                  onChange={(value) => setSelectedProficiency(value)}
                  placeholder="All Levels"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recent Searches - Show when search is empty */}
      {!searchQuery && recentSearches.length > 0 && (
        <div className="mb-6 bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-gray-600" />
              <h3 className="font-semibold text-gray-900">Recent Searches</h3>
            </div>
            <button
              onClick={() => setShowClearDialog(true)}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear All
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((search, index) => (
              <div
                key={index}
                className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg transition-colors group"
              >
                <button
                  onClick={() => setSearchQuery(search)}
                  className="text-sm text-gray-700 hover:text-gray-900"
                >
                  {search}
                </button>
                <button
                  onClick={() => setRecentSearches(recentSearches.filter((_, i) => i !== index))}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {!isLoading && (
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            {filteredResults.length} result{filteredResults.length !== 1 ? "s" : ""} found
          </p>
        </div>
      )}

      {isLoading ? (
        <SkeletonList count={4} />
      ) : (
        <div className="space-y-4">
          {filteredResults.map((result) => (
          <Link
            key={result.id}
            to={`/app/match/${result.id}`}
            className="block bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
                {result.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-medium">{result.name}</h3>
                    <p className="text-sm text-gray-600">{result.location}</p>
                  </div>
                  <span className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                    {result.proficiency}
                  </span>
                </div>

                <div className="mb-3">
                  <h4 className="font-medium text-sm mb-1">{result.skill}</h4>
                  <p className="text-sm text-gray-600">{result.description}</p>
                  <span className="text-xs text-gray-500 mt-1 inline-block">{result.category}</span>
                </div>

                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    {result.rating}
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {result.totalExchanges} exchanges
                  </div>
                </div>
              </div>
            </div>
          </Link>
          ))}
        </div>
      )}

      {!isLoading && filteredResults.length === 0 && (
        <div className="text-center py-12">
          <SearchIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
          <p className="text-gray-600 mb-4">
            Try adjusting your search or filters to find what you're looking for
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("");
              setSelectedProficiency("");
            }}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Clear All Confirmation Dialog */}
      {showClearDialog && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowClearDialog(false);
          }}
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Clear Recent Searches?</h3>
                <p className="text-sm text-gray-600">This action cannot be undone</p>
              </div>
            </div>

            <p className="text-gray-700 mb-6">
              Are you sure you want to clear all recent searches? This will remove all {recentSearches.length} saved search items.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowClearDialog(false)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-all font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setRecentSearches([]);
                  setShowClearDialog(false);
                  toast.success("Recent searches cleared", {
                    description: "All search history has been removed",
                  });
                }}
                className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 active:bg-red-800 transition-all font-bold"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
