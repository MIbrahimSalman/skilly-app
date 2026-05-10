import { createDrawerNavigator } from '@react-navigation/drawer';
import { TouchableOpacity, View, Text } from 'react-native';
import { DrawerParamList } from '../types/navigation';
import { TabNavigator } from './TabNavigator';
import { CustomDrawerContent } from './CustomDrawerContent';

import { SessionScheduleScreen } from '../screens/sessions/SessionScheduleScreen';
import { ConnectionRequestsScreen } from '../screens/requests/ConnectionRequestsScreen';
import { ContentLibraryScreen } from '../screens/content/ContentLibraryScreen';
import { UploadContentScreen } from '../screens/content/UploadContentScreen';
import { RateUserScreen } from '../screens/ratings/RateUserScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { ReportUserScreen } from '../screens/report/ReportUserScreen';
import { FAQScreen } from '../screens/help/FAQScreen';

import { Calendar, UserPlus, Library, Upload, Star, Settings, Flag, HelpCircle, Menu } from 'lucide-react-native';

const Drawer = createDrawerNavigator<DrawerParamList>();

export function DrawerNavigator() {
  return (
    <Drawer.Navigator 
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={({ navigation }) => ({ 
        headerShown: true, 
        headerTitle: 'Skilly',
        headerTitleAlign: 'center',
        headerTitleStyle: { color: '#2563EB', fontWeight: 'bold', fontSize: 20 },
        headerStyle: { backgroundColor: '#ffffff', elevation: 0, shadowOpacity: 0, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' }, 
        headerLeftContainerStyle: { paddingLeft: 16 },
        headerRightContainerStyle: { paddingRight: 16 },
        headerLeft: () => (
          <TouchableOpacity 
            onPress={() => navigation.toggleDrawer()}
            className="p-1 active:bg-gray-100 rounded-lg"
          >
            <Menu color="#4b5563" size={24} />
          </TouchableOpacity>
        ),
        headerRight: () => (
          <TouchableOpacity 
            onPress={() => navigation.navigate('FAQ')}
            className="p-1 active:bg-gray-100 rounded-lg"
          >
            <HelpCircle color="#4b5563" size={24} />
          </TouchableOpacity>
        ),
      })}
    >
      <Drawer.Screen name="AppTabs" component={TabNavigator} />
      <Drawer.Screen name="Sessions" component={SessionScheduleScreen} />
      <Drawer.Screen name="ConnectionRequests" component={ConnectionRequestsScreen} />
      <Drawer.Screen name="ContentLibrary" component={ContentLibraryScreen} />
      <Drawer.Screen name="UploadContent" component={UploadContentScreen} />
      <Drawer.Screen name="RateUser" component={RateUserScreen} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
      <Drawer.Screen name="ReportUser" component={ReportUserScreen} />
      <Drawer.Screen name="FAQ" component={FAQScreen} />
    </Drawer.Navigator>
  );
}
