import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, ActivityIndicator } from 'react-native';
import { Upload, FileVideo, Play, Calendar, Search, RotateCcw, X, AlertTriangle, Clock } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { DrawerParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';
import { useAuth } from '../../contexts/AuthContext';
import {
  subscribeToMyUploads,
  subscribeToTrashedContent,
  subscribeToAvailableContent,
  softDeleteContent,
  restoreContent,
  ContentDoc,
  formatFileSize,
} from '../../services/firebase/contentService';

type NavigationProp = DrawerNavigationProp<DrawerParamList, 'ContentLibrary'>;

function daysUntilPermanentDelete(deletedAt: Date | null): number {
  if (!deletedAt) return 30;
  const diff = Date.now() - deletedAt.getTime();
  return Math.max(0, 30 - Math.floor(diff / 86400000));
}

export function ContentLibraryScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'my-uploads' | 'available' | 'trash'>('my-uploads');
  const [searchQuery, setSearchQuery] = useState('');
  const [myUploads, setMyUploads] = useState<ContentDoc[]>([]);
  const [trashedContent, setTrashedContent] = useState<ContentDoc[]>([]);
  const [availableContent, setAvailableContent] = useState<ContentDoc[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [contentToDelete, setContentToDelete] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.uid) return;

    // Subscribe to all three content lists simultaneously
    const unsubMyUploads = subscribeToMyUploads(user.uid, (items) => {
      setMyUploads(items);
      setIsLoading(false);
    });

    const unsubTrashed = subscribeToTrashedContent(user.uid, (items) => {
      setTrashedContent(items);
    });

    const unsubAvailable = subscribeToAvailableContent(user.uid, (items) => {
      setAvailableContent(items);
    });

    return () => {
      unsubMyUploads();
      unsubTrashed();
      unsubAvailable();
    };
  }, [user?.uid]);

  const handleDeleteContent = async () => {
    if (!contentToDelete) return;
    setProcessingId(contentToDelete);
    try {
      await softDeleteContent(contentToDelete);
      ToastService.info('Moved to trash', 'Item will be permanently deleted in 30 days');
    } catch {
      ToastService.error('Failed to delete', 'Please try again');
    } finally {
      setContentToDelete(null);
      setProcessingId(null);
    }
  };

  const handleRestore = async (id: string) => {
    setProcessingId(id);
    try {
      await restoreContent(id);
      ToastService.success('Content restored', 'Back in your uploads');
    } catch {
      ToastService.error('Failed to restore', 'Please try again');
    } finally {
      setProcessingId(null);
    }
  };

  const filterBySearch = (items: ContentDoc[]) =>
    searchQuery
      ? items.filter((c) => c.title.toLowerCase().includes(searchQuery.toLowerCase()))
      : items;

  const TabButton = ({ id, label }: { id: typeof activeTab; label: string }) => (
    <TouchableOpacity
      onPress={() => setActiveTab(id)}
      className={`flex-1 py-4 items-center border-b-2 ${activeTab === id ? 'border-blue-600 bg-blue-50' : 'border-transparent bg-white'}`}
    >
      <Text className={`font-semibold ${activeTab === id ? 'text-blue-600' : 'text-gray-600'}`}>{label}</Text>
    </TouchableOpacity>
  );

  const EmptyState = ({ icon: Icon, message }: { icon: any; message: string }) => (
    <View className="items-center py-12">
      <Icon color="#d1d5db" size={56} />
      <Text className="text-gray-500 text-center mt-4">{message}</Text>
    </View>
  );

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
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

        {/* Security notice */}
        <View className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <Text className="text-sm font-medium text-blue-800 mb-1">Content Security</Text>
          <Text className="text-sm text-blue-800">
            All content is protected and only accessible to your confirmed learning partners.
          </Text>
        </View>

        {/* Tabs + search */}
        <View className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
          <View className="flex-row border-b border-gray-200">
            <TabButton id="my-uploads" label={`My Uploads (${myUploads.length})`} />
            <TabButton id="available" label={`Available (${availableContent.length})`} />
            <TabButton id="trash" label={`Trash (${trashedContent.length})`} />
          </View>

          <View className="p-4 border-b border-gray-200 bg-gray-50">
            <View className="flex-row items-center bg-white border border-gray-300 rounded-lg px-3">
              <Search color="#9ca3af" size={16} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search by title..."
                className="flex-1 py-2 px-2 text-gray-900"
              />
            </View>
          </View>

          <View className="p-4">
            {isLoading ? (
              <View className="items-center py-8">
                <ActivityIndicator size="large" color="#2563EB" />
              </View>
            ) : activeTab === 'trash' ? (
              filterBySearch(trashedContent).length > 0 ? (
                filterBySearch(trashedContent).map((content) => (
                  <View key={content.id} className="bg-white rounded-xl border border-red-200 p-4 mb-3">
                    <View className="flex-row items-start gap-3">
                      <View className="w-20 h-16 bg-gray-100 rounded-lg items-center justify-center">
                        <FileVideo color="#9ca3af" size={24} />
                      </View>
                      <View className="flex-1">
                        <Text className="font-medium mb-1 text-gray-700">{content.title}</Text>
                        <View className="flex-row items-center gap-1 mb-2">
                          <Clock color="#dc2626" size={12} />
                          <Text className="text-red-600 text-xs font-medium">
                            {daysUntilPermanentDelete(content.deletedAt)} days remaining
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => handleRestore(content.id)}
                          disabled={processingId === content.id}
                          className="flex-row items-center gap-1 bg-green-600 self-start px-3 py-1.5 rounded-lg"
                        >
                          {processingId === content.id ? (
                            <ActivityIndicator size="small" color="white" />
                          ) : (
                            <>
                              <RotateCcw color="white" size={14} />
                              <Text className="text-white text-xs font-medium">Restore</Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))
              ) : (
                <EmptyState icon={RotateCcw} message="Your trash is empty" />
              )
            ) : activeTab === 'my-uploads' ? (
              filterBySearch(myUploads).length > 0 ? (
                filterBySearch(myUploads).map((content) => (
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
                            <Text className="text-xs text-gray-600">
                              {content.createdAt.toLocaleDateString()}
                            </Text>
                          </View>
                          <Text className="text-xs text-gray-600">{formatFileSize(content.fileSize)}</Text>
                        </View>
                        <View className="flex-row items-center gap-2">
                          <View className="bg-purple-100 px-2 py-0.5 rounded-full">
                            <Text className="text-[10px] text-purple-700 font-medium">{content.fileType}</Text>
                          </View>
                          <Text className="text-xs text-gray-600">{content.views} views</Text>
                        </View>
                      </View>
                      <TouchableOpacity
                        onPress={() => setContentToDelete(content.id)}
                        className="p-2"
                      >
                        <Text className="text-red-600 text-sm font-bold">Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              ) : (
                <EmptyState
                  icon={Upload}
                  message={'No uploads yet.\nTap the Upload button to share content with your learning partners.'}
                />
              )
            ) : (
              filterBySearch(availableContent).length > 0 ? (
                filterBySearch(availableContent).map((content) => (
                  <View key={content.id} className="bg-gray-50 rounded-xl border border-gray-200 p-4 mb-3">
                    <View className="flex-row items-start gap-3">
                      <View className="w-24 h-16 bg-gray-900 rounded-lg items-center justify-center relative">
                        <FileVideo color="#4b5563" size={32} />
                        <View className="absolute inset-0 bg-black/20 items-center justify-center">
                          <Play color="white" size={24} />
                        </View>
                      </View>
                      <View className="flex-1">
                        <Text className="font-medium text-slate-900 mb-1">{content.title}</Text>
                        <View className="flex-row items-center gap-2 mt-1">
                          <View className="bg-purple-100 self-start px-2 py-0.5 rounded-full">
                            <Text className="text-[10px] text-purple-700 font-medium">{content.category}</Text>
                          </View>
                          <View className="bg-blue-100 self-start px-2 py-0.5 rounded-full">
                            <Text className="text-[10px] text-blue-700 font-medium">{content.fileType}</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  </View>
                ))
              ) : (
                <EmptyState
                  icon={Play}
                  message={"No content available yet.\nYour learning partners haven't uploaded anything."}
                />
              )
            )}
          </View>
        </View>
      </ScrollView>

      {/* Delete confirmation modal */}
      <Modal visible={contentToDelete !== null} transparent animationType="fade">
        <View className="flex-1 bg-black/50 justify-center p-4">
          <View className="bg-white rounded-xl w-full p-6">
            <View className="flex-row items-center gap-3 mb-4">
              <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center">
                <AlertTriangle color="#dc2626" size={24} />
              </View>
              <View>
                <Text className="text-xl font-bold text-red-600">Delete Content?</Text>
                <Text className="text-sm text-gray-600">This can be undone in 30 days</Text>
              </View>
            </View>
            <Text className="text-gray-700 mb-6">
              Move "{myUploads.find((c) => c.id === contentToDelete)?.title}" to trash?
            </Text>
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setContentToDelete(null)}
                className="flex-1 p-3 border border-gray-300 rounded-lg items-center"
              >
                <Text className="font-medium text-gray-700">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDeleteContent}
                disabled={!!processingId}
                className="flex-1 bg-red-600 p-3 rounded-lg items-center flex-row justify-center gap-2"
              >
                {processingId ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <>
                    <X color="white" size={16} />
                    <Text className="font-bold text-white">Delete</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}
