import { DarkTheme, DefaultTheme, Theme } from '@react-navigation/native';
import { ColorSchemeName } from 'react-native';

import { colors } from './colors';

export function AppTheme(scheme: ColorSchemeName): Theme {
    const palette = scheme === 'dark' ? colors.dark : colors.light;
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;

    return {
        ...base,
        colors: {
            ...base.colors,
            background: palette.background,
            card: palette.card,
            text: palette.text,
            border: palette.border,
            primary: palette.primary,
        },
    };
}
