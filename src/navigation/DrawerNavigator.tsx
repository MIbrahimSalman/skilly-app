import { createDrawerNavigator } from '@react-navigation/drawer';
import { TouchableOpacity } from 'react-native';
import { DrawerParamList } from '../types/navigation';
import { TabNavigator } from './TabNavigator';
import { CustomDrawerContent } from './CustomDrawerContent';

// ReportUser stays in Drawer so it's reachable via navigate() from any navigator in the tree
import { ReportUserScreen } from '../screens/report/ReportUserScreen';

import { HelpCircle, Menu } from 'lucide-react-native';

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
            onPress={() => (navigation as any).navigate('AppTabs', { screen: 'Home', params: { screen: 'FAQ' } })}
            className="p-1 active:bg-gray-100 rounded-lg"
          >
            <HelpCircle color="#4b5563" size={24} />
          </TouchableOpacity>
        ),
      })}
    >
      <Drawer.Screen name="AppTabs" component={TabNavigator} />
      {/* ReportUser is kept here so it is reachable via navigate() from MatchDetailScreen (in SearchStack) */}
      <Drawer.Screen name="ReportUser" component={ReportUserScreen} options={{ headerShown: false }} />
    </Drawer.Navigator>
  );
}
