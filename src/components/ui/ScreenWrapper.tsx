import { ViewProps, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function ScreenWrapper({
  children,
  className,
  scroll = false,
  ...props
}: ViewProps & { className?: string; scroll?: boolean }) {
  const content = (
    <View className={`flex-1 bg-slate-50 dark:bg-slate-900 ${className || ''}`} {...props}>
      {children}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      {scroll ? (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}
