import { useColorScheme } from 'react-native';

import { colors } from '../theme/colors';

export function useAppTheme() {
    const scheme = useColorScheme();
    return {
        scheme,
        colors: scheme === 'dark' ? colors.dark : colors.light,
    };
}
