const fs = require('fs');
const path = require('path');

const screens = [
  'auth/LoginScreen.tsx', 'auth/RegisterScreen.tsx', 'auth/ForgotPasswordScreen.tsx',
  'home/HomeScreen.tsx',
  'search/SearchScreen.tsx', 'search/MatchDetailScreen.tsx',
  'messages/MessagesScreen.tsx', 'messages/ChatScreen.tsx',
  'notifications/NotificationsScreen.tsx',
  'profile/ProfileScreen.tsx', 'profile/EditProfileScreen.tsx', 'profile/RatingsScreen.tsx',
  'sessions/SessionScheduleScreen.tsx',
  'requests/ConnectionRequestsScreen.tsx',
  'content/ContentLibraryScreen.tsx', 'content/UploadContentScreen.tsx',
  'ratings/RateUserScreen.tsx',
  'settings/SettingsScreen.tsx',
  'report/ReportUserScreen.tsx',
  'help/FAQScreen.tsx'
];

screens.forEach(file => {
  const name = path.basename(file, '.tsx');
  const content = `import { View, Text } from 'react-native';

export function ${name}() {
  return (
    <View className="flex-1 items-center justify-center">
      <Text>${name}</Text>
    </View>
  );
}
`;
  fs.writeFileSync(path.join(__dirname, 'src/screens', file), content);
});
