import { PropsWithChildren } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type ScreenProps = PropsWithChildren<{
    className?: string;
}>;

export function Screen({ children, className }: ScreenProps) {
    return (
        <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
            <View className={['flex-1 px-5 pt-4', className].filter(Boolean).join(' ')}>{children}</View>
        </SafeAreaView>
    );
}
