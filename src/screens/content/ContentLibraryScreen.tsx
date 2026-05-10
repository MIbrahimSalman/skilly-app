import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal } from 'react-native';
import { Upload, FileVideo, Play, Calendar, Search, Trash2, RotateCcw, X, AlertTriangle } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { DrawerParamList } from '../../types/navigation';

type NavigationProp = DrawerNavigationProp<DrawerParamList, 'ContentLibrary'>;

const categories = ["All Categories", "Programming", "Language", "Music", "Creative", "Other"];

const initialMyUploads = [
  { id: 1, title: "Introduction to React Hooks", uploadDate: "2026-04-20", size: "125 MB", duration: "45:30", category: "Programming", views: 3 },
  { id: 2, title: "Building a REST API with Node.js", uploadDate: "2026-04-18", size: "230 MB", duration: "1:15:20", category: "Programming", views: 2 },
];

const initialTrashed = [
  { id: 3, title: "Advanced JavaScript Patterns", uploadDate: "2026-04-10", size: "180 MB", duration: "58:20", category: "Programming", views: 5, deletedDate: "2026-04-25", daysRemaining: 25 },
];

const availableContent = [
  { id: 1, title: "Python Basics - Variables and Data Types", teacher: "Sarah Chen", avatar: "SC", uploadDate: "2026-04-22", duration: "38:15", category: "Programming", watched: false, rating: 4.8, views: 245 },
  { id: 2, title: "Guitar Chord Progressions for Beginners", teacher: "James Wilson", avatar: "JW", uploadDate: "2026-04-15", duration: "28:45", category: "Music", watched: false, rating: 4.5, views: 156 },
];

export function ContentLibraryScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [activeTab, setActiveTab] = useState<"my-uploads" | "available" | "trash">("my-uploads");
  const [searchQuery, setSearchQuery] = useState("");
  const [myUploads, setMyUploads] = useState(initialMyUploads);
  const [trashedContent, setTrashedContent] = useState(initialTrashed);

  const [contentToDelete, setContentToDelete] = useState<number | null>(null);

  const handleDeleteContent = () => {
    if (contentToDelete === null) return;
    const content = myUploads.find(c => c.id === contentToDelete);
    if (content) {
      setMyUploads(myUploads.filter(c => c.id !== contentToDelete));
      setTrashedContent([...trashedContent, { ...content, deletedDate: new Date().toISOString(), daysRemaining: 30 }]);
    }
    setContentToDelete(null);
  };

  const handleRestore = (id: number) => {
    const content = trashedContent.find(c => c.id === id);
    if (content) {
      setTrashedContent(trashedContent.filter(c => c.id !== id));
      const { deletedDate, daysRemaining, ...original } = content;
      setMyUploads([...myUploads, original]);
    }
  };

  const TabButton = ({ id, label }: { id: typeof activeTab, label: string }) => (
    <TouchableOpacity
      onPress={() => setActiveTab(id)}
      className={`flex-1 py-4 items-center border-b-2 ${activeTab === id ? 'border-blue-600 bg-blue-50' : 'border-transparent bg-white'}`}
    >
      <Text className={`font-semibold ${activeTab === id ? 'text-blue-600' : 'text-gray-600'}`}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-2xl font-semibold text-slate-900">Content Library</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('UploadContent')}
            className="bg-blue-600 px-4 py-2 rounded-lg flex-row items-center gap-2"
          >
            <Upload color="white" size={16} />
            <Text className="text-white font-bold text-sm">Upload</Text>
          </TouchableOpacity>
        </View>

        <View className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex-row gap-2">
          <View className="flex-1">
            <Text className="text-sm font-medium text-blue-800 mb-1">Content Security</Text>
            <Text className="text-sm text-blue-800">All content is protected and only accessible to your confirmed learning partners.</Text>
          </View>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
          <View className="flex-row border-b border-gray-200">
            <TabButton id="my-uploads" label={`My Uploads (${myUploads.length})`} />
            <TabButton id="available" label={`Available (${availableContent.length})`} />
            <TabButton id="trash" label={`Trash (${trashedContent.length})`} />
          </View>

          <View className="p-4 border-b border-gray-200 bg-gray-50 flex-row gap-3">
            <View className="flex-1 flex-row items-center bg-white border border-gray-300 rounded-lg px-3">
              <Search color="#9ca3af" size={16} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search by title..."
                className="flex-1 py-2 px-2"
              />
            </View>
          </View>

          <View className="p-4">
            {activeTab === 'trash' ? (
              <View>
                {trashedContent.map((content) => (
                  <View key={content.id} className="bg-white rounded-xl border border-red-200 p-4 mb-3">
                    <View className="flex-row items-start gap-3">
                      <View className="w-20 h-16 bg-gray-100 rounded-lg items-center justify-center">
                        <FileVideo color="#9ca3af" size={24} />
                      </View>
                      <View className="flex-1">
                        <Text className="font-medium mb-1 text-gray-700">{content.title}</Text>
                        <Text className="text-red-600 text-xs font-medium mb-2">{content.daysRemaining} days remaining</Text>
                        <View className="flex-row gap-2">
                          <TouchableOpacity onPress={() => handleRestore(content.id)} className="flex-row items-center gap-1 bg-green-600 px-3 py-1.5 rounded-lg">
                            <RotateCcw color="white" size={14} />
                            <Text className="text-white text-xs font-medium">Restore</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : activeTab === 'my-uploads' ? (
              <View>
                {myUploads.map((content) => (
                  <View key={content.id} className="bg-gray-50 rounded-xl border border-gray-200 p-4 mb-3">
                    <View className="flex-row items-start gap-3">
                      <View className="w-20 h-16 bg-gray-300 rounded-lg items-center justify-center">
                        <FileVideo color="#6b7280" size={24} />
                      </View>
                      <View className="flex-1">
                        <Text className="font-medium mb-1 text-slate-900">{content.title}</Text>
                        <View className="flex-row flex-wrap items-center gap-2 mb-1">
                          <View className="flex-row items-center gap-1">
                            <Calendar color="#4b5563" size={12} />
                            <Text className="text-xs text-gray-600">{content.uploadDate}</Text>
                          </View>
                          <Text className="text-xs text-gray-600">{content.duration}</Text>
                        </View>
                        <Text className="text-xs text-gray-600">{content.views} views</Text>
                      </View>
                      <TouchableOpacity onPress={() => setContentToDelete(content.id)} className="p-2">
                        <Text className="text-red-600 text-sm font-bold">Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View>
                {availableContent.map((content) => (
                  <View key={content.id} className="bg-gray-50 rounded-xl border border-gray-200 p-4 mb-3">
                    <View className="flex-row items-start gap-3">
                      <View className="w-24 h-16 bg-gray-900 rounded-lg items-center justify-center relative">
                        <FileVideo color="#4b5563" size={32} />
                        <View className="absolute inset-0 bg-black/20 items-center justify-center">
                          <Play color="white" size={24} />
                        </View>
                        <Text className="absolute bottom-1 right-1 bg-black/75 text-white text-[10px] px-1 rounded">{content.duration}</Text>
                      </View>
                      <View className="flex-1">
                        <Text className="font-medium text-slate-900 mb-1">{content.title}</Text>
                        <Text className="text-sm text-gray-600 mb-1">{content.teacher}</Text>
                        <View className="bg-purple-100 self-start px-2 py-0.5 rounded-full mt-1">
                          <Text className="text-[10px] text-purple-700 font-medium">{content.category}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <Modal visible={contentToDelete !== null} transparent animationType="fade">
        <View className="flex-1 bg-black/50 justify-center p-4">
          <View className="bg-white rounded-xl w-full p-6">
            <View className="flex-row items-center gap-3 mb-4">
              <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center">
                <AlertTriangle color="#dc2626" size={24} />
              </View>
              <View>
                <Text className="text-xl font-bold text-red-600">Delete Content?</Text>
                <Text className="text-sm text-gray-600">This action can be undone in 30 days</Text>
              </View>
            </View>
            <Text className="text-gray-700 mb-6">
              Are you sure you want to move "{myUploads.find(c => c.id === contentToDelete)?.title}" to trash?
            </Text>
            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setContentToDelete(null)} className="flex-1 p-3 border border-gray-300 rounded-lg items-center">
                <Text className="font-medium text-gray-700">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDeleteContent} className="flex-1 bg-red-600 p-3 rounded-lg items-center flex-row justify-center gap-2">
                <X color="white" size={16} />
                <Text className="font-bold text-white">Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}
