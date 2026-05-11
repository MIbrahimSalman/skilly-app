import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ArrowLeft, Upload, FileVideo, X, CheckCircle2 } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import * as ImagePicker from 'expo-image-picker';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { AppInput } from '../../components/ui/AppInput';
import { DrawerParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';
import { useAuth } from '../../contexts/AuthContext';
import { uploadContent, formatFileSize } from '../../services/firebase/contentService';

type NavigationProp = DrawerNavigationProp<DrawerParamList, 'UploadContent'>;

const categories = ['Programming', 'Language', 'Music', 'Creative', 'Culinary', 'Sports', 'Business', 'Other'];

interface PickedFile {
  name: string;
  uri: string;
  size: number;
  mimeType: string;
}

function getFileType(mimeType: string): string {
  if (mimeType?.startsWith('video/')) return 'Video';
  if (mimeType === 'application/pdf') return 'PDF';
  if (mimeType?.startsWith('image/')) return 'Image';
  return 'File';
}

export function UploadContentScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [pickedFile, setPickedFile] = useState<PickedFile | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadComplete, setUploadComplete] = useState(false);

  const handleFileSelect = async () => {
    // Request media library permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      ToastService.error('Permission denied', 'Please allow media access in your device settings');
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All, // images + videos
        allowsEditing: false,
        quality: 0.9,
      });

      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        const isVideo = asset.type === 'video';
        setPickedFile({
          name: asset.fileName ?? `file_${Date.now()}.${isVideo ? 'mp4' : 'jpg'}`,
          uri: asset.uri,
          size: asset.fileSize ?? 0,
          mimeType: isVideo ? 'video/mp4' : 'image/jpeg',
        });
        ToastService.success('File selected', asset.fileName ?? 'File ready to upload');
      }
    } catch {
      ToastService.error('Could not pick file', 'Please try again');
    }
  };

  const handleUpload = async () => {
    if (!title || !selectedCategory || !pickedFile) {
      ToastService.error('Missing fields', 'Please fill in all fields and select a file');
      return;
    }
    if (!user?.uid) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      await uploadContent(
        {
          uploadedBy: user.uid,
          title,
          category: selectedCategory,
          sharedWith: [], // In production, pass connected user UIDs here
          localUri: pickedFile.uri,
          fileName: pickedFile.name,
          fileType: getFileType(pickedFile.mimeType),
        },
        (pct) => setUploadProgress(pct),
      );

      setUploadComplete(true);
      setTimeout(() => navigation.navigate('ContentLibrary'), 2000);
    } catch (err: any) {
      ToastService.error('Upload failed', err?.message ?? 'Please check your connection and try again');
    } finally {
      setIsUploading(false);
    }
  };

  if (uploadComplete) {
    return (
      <ScreenWrapper>
        <View className="flex-1 justify-center items-center p-8">
          <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-4">
            <CheckCircle2 color="#16a34a" size={32} />
          </View>
          <Text className="text-2xl font-semibold mb-2 text-slate-900">Upload Complete!</Text>
          <Text className="text-gray-600 text-center mb-4">
            Your content has been successfully uploaded and is now available to your learning partners.
          </Text>
          <Text className="text-sm text-gray-500">Redirecting to content library...</Text>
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
          <Text className="text-2xl font-semibold text-slate-900">Upload Content</Text>
        </View>

        <View className="bg-white rounded-xl border border-gray-200 p-6">
          {/* Title */}
          <AppInput
            label="Content Title *"
            placeholder="e.g., Introduction to React Hooks"
            value={title}
            onChangeText={setTitle}
            editable={!isUploading}
          />

          {/* Category */}
          <Text className="text-sm font-medium text-gray-700 mb-2 mt-2">Category *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                disabled={isUploading}
                className={`px-4 py-2 rounded-full mr-2 border ${
                  selectedCategory === cat ? 'bg-blue-600 border-blue-600' : 'bg-gray-50 border-gray-200'
                }`}
              >
                <Text className={selectedCategory === cat ? 'text-white font-medium text-sm' : 'text-gray-700 text-sm'}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* File picker */}
          <Text className="text-sm font-medium text-gray-700 mb-2">Content File *</Text>
          {!pickedFile ? (
            <TouchableOpacity
              onPress={handleFileSelect}
              disabled={isUploading}
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 items-center justify-center mb-6"
            >
              <Upload color="#9ca3af" size={48} />
              <Text className="text-gray-700 font-medium mt-3 mb-1">Tap to select file</Text>
              <Text className="text-sm text-gray-500">Videos and Images from your library</Text>
            </TouchableOpacity>
          ) : (
            <View className="border border-gray-300 rounded-lg p-4 mb-6">
              <View className="flex-row items-center gap-3">
                <FileVideo color="#2563eb" size={40} />
                <View className="flex-1">
                  <Text className="font-medium text-slate-900" numberOfLines={1}>{pickedFile.name}</Text>
                  <Text className="text-sm text-gray-600">{formatFileSize(pickedFile.size)}</Text>
                  <Text className="text-xs text-gray-400">{getFileType(pickedFile.mimeType)}</Text>
                </View>
                {!isUploading && (
                  <TouchableOpacity onPress={() => setPickedFile(null)}>
                    <X color="#9ca3af" size={20} />
                  </TouchableOpacity>
                )}
              </View>

              {/* Progress bar */}
              {isUploading && (
                <View className="mt-4">
                  <View className="flex-row justify-between mb-2">
                    <Text className="text-sm text-gray-700">Uploading to Firebase Storage...</Text>
                    <Text className="text-sm font-bold text-blue-600">{uploadProgress}%</Text>
                  </View>
                  <View className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <View
                      className="h-full bg-blue-600 rounded-full"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </View>
                </View>
              )}
            </View>
          )}

          <AppButton
            title={isUploading ? `Uploading ${uploadProgress}%...` : 'Upload Content'}
            onPress={handleUpload}
            loading={isUploading}
            disabled={!title || !selectedCategory || !pickedFile || isUploading}
          />
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}
