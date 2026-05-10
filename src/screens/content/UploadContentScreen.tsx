import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { ArrowLeft, Upload, FileVideo, X, CheckCircle2 } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { AppInput } from '../../components/ui/AppInput';
import { DrawerParamList } from '../../types/navigation';
import { ToastService } from '../../services/toast';

type NavigationProp = DrawerNavigationProp<DrawerParamList, 'UploadContent'>;

export function UploadContentScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [title, setTitle] = useState("");
  const [selectedMatch, setSelectedMatch] = useState("");
  const [file, setFile] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadComplete, setUploadComplete] = useState(false);

  const handleFileSelect = () => {
    setFile(true);
    ToastService.success("File selected");
  };

  const handleUpload = () => {
    if (!title || !selectedMatch || !file) {
      ToastService.error("Missing fields", "Please fill in all fields");
      return;
    }
    
    setIsUploading(true);
    setUploadProgress(0);
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setUploadProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setIsUploading(false);
        setUploadComplete(true);
        setTimeout(() => {
          navigation.navigate('ContentLibrary');
        }, 2000);
      }
    }, 200);
  };

  if (uploadComplete) {
    return (
      <ScreenWrapper>
        <View className="flex-1 justify-center items-center p-8">
          <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-4">
            <CheckCircle2 color="#16a34a" size={32} />
          </View>
          <Text className="text-2xl font-semibold mb-2 text-slate-900">Upload Complete!</Text>
          <Text className="text-gray-600 text-center mb-4">Your content has been successfully uploaded and is now available to your matched learner.</Text>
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
          <AppInput 
            label="Content Title *" 
            placeholder="e.g., Introduction to React Hooks" 
            value={title} 
            onChangeText={setTitle} 
            editable={!isUploading}
          />
          
          <AppInput 
            label="Share with (Match Name) *" 
            placeholder="e.g., Sarah Chen" 
            value={selectedMatch} 
            onChangeText={setSelectedMatch} 
            editable={!isUploading}
          />
          
          <Text className="text-sm font-medium text-gray-700 mb-2 mt-4">Content File *</Text>
          {!file ? (
            <TouchableOpacity 
              onPress={handleFileSelect}
              disabled={isUploading}
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 items-center justify-center mb-6"
            >
              <Upload color="#9ca3af" size={48} className="mb-3" />
              <Text className="text-gray-700 font-medium mb-1">Tap to select file</Text>
              <Text className="text-sm text-gray-500">PDF, Video, Images (max 500 MB)</Text>
            </TouchableOpacity>
          ) : (
            <View className="border border-gray-300 rounded-lg p-4 mb-6">
              <View className="flex-row items-center gap-3">
                <FileVideo color="#2563eb" size={40} />
                <View className="flex-1">
                  <Text className="font-medium text-slate-900">video_tutorial.mp4</Text>
                  <Text className="text-sm text-gray-600">125 MB</Text>
                </View>
                {!isUploading && (
                  <TouchableOpacity onPress={() => setFile(false)}>
                    <X color="#9ca3af" size={20} />
                  </TouchableOpacity>
                )}
              </View>
              {isUploading && (
                <View className="mt-4">
                  <View className="flex-row justify-between mb-2">
                    <Text className="text-sm text-gray-700">Uploading...</Text>
                    <Text className="text-sm font-bold text-blue-600">{uploadProgress}%</Text>
                  </View>
                  <View className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <View className="h-full bg-blue-600" style={{ width: `${uploadProgress}%` }} />
                  </View>
                </View>
              )}
            </View>
          )}

          <AppButton 
            title={isUploading ? `Uploading ${uploadProgress}%...` : "Upload Content"} 
            onPress={handleUpload} 
            loading={isUploading} 
            disabled={!title || !selectedMatch || !file} 
          />
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}
