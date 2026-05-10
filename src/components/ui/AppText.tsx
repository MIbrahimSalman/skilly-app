import { Text, TextProps } from 'react-native';

const base = 'text-slate-900 dark:text-slate-100';

export function AppText({ className, ...props }: TextProps & { className?: string }) {
    return <Text className={[base, className].filter(Boolean).join(' ')} {...props} />;
}
