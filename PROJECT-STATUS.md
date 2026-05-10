# Skilly App - Current Setup

Date: 2026-05-09

## Overview
- Expo + React Native (TypeScript)
- React Navigation with stack + bottom tabs
- NativeWind for styling
- Light mode forced for now, toggle planned later
- Expo Router removed

## Entry Points
- index.js registers the app root with Expo.
- src/App.tsx wires navigation and forces light mode.

## Navigation
- Stack navigator: src/navigation/RootNavigator.tsx
- Bottom tabs: src/navigation/TabNavigator.tsx
- Navigation types: src/types/navigation.ts

## Theming and Dark Mode
- Tailwind config uses darkMode: 'class'.
- App forces light mode via NativeWind setColorScheme('light').
- React Navigation theme uses AppTheme('light').
- Settings screen notes toggle is coming soon.

## NativeWind Setup
- babel.config.js presets include babel-preset-expo and nativewind/babel.
- Tailwind content paths include src, App, index.
- nativewind-env.d.ts is included for types.

## Aliases
- TypeScript alias: @/* -> src/* (tsconfig.json)
- Babel module-resolver alias: @ -> ./src (babel.config.js)

## Folder Structure (src)
- App.tsx
- components/
  - ui/AppText.tsx
  - ui/Card.tsx
  - ui/Screen.tsx
- hooks/
  - useAppTheme.ts
- navigation/
  - RootNavigator.tsx
  - TabNavigator.tsx
- screens/
  - HomeScreen.tsx
  - ExploreScreen.tsx
  - SettingsScreen.tsx
  - DetailsScreen.tsx
  - ModalScreen.tsx
- services/
  - firebase/index.ts (placeholder)
- theme/
  - colors.ts
  - navigation.ts
- types/
  - navigation.ts
- utils/
  - format.ts

## App Config (app.json)
- web.output is set to "single" (no Expo Router required).
- reactCompiler experiment enabled.

## Dependencies
- @expo/vector-icons: ^15.0.3
- @react-navigation/bottom-tabs: ^7.15.13
- @react-navigation/elements: ^2.6.3
- @react-navigation/native: ^7.2.4
- @react-navigation/native-stack: ^7.14.14
- expo: ~54.0.33
- expo-constants: ~18.0.13
- expo-font: ~14.0.11
- expo-haptics: ~15.0.8
- expo-image: ~3.0.11
- expo-linking: ~8.0.11
- expo-splash-screen: ~31.0.13
- expo-status-bar: ~3.0.9
- expo-symbols: ~1.0.8
- expo-system-ui: ~6.0.9
- expo-web-browser: ~15.0.10
- nativewind: ^4.2.3
- react: 19.1.0
- react-dom: 19.1.0
- react-native: 0.81.5
- react-native-gesture-handler: ~2.28.0
- react-native-reanimated: ~4.1.1
- react-native-safe-area-context: ~5.6.0
- react-native-screens: ~4.16.0
- react-native-web: ~0.21.0
- react-native-worklets: 0.5.1

## Dev Dependencies
- @types/react: ~19.1.0
- babel-plugin-module-resolver: ^5.0.2
- eslint: ^9.25.0
- eslint-config-expo: ~10.0.0
- tailwindcss: ^3.4.19
- typescript: ~5.9.2

## Scripts
- start: expo start
- android: expo start --android
- ios: expo start --ios
- web: expo start --web
- lint: expo lint
- reset-project: node ./scripts/reset-project.js

## Notes
- Dark mode is intentionally disabled for now. When you are ready for a toggle, switch to app-controlled theme state and expose a toggle in Settings.
- Firebase integration should be added under src/services/firebase.

## Detailed Plan (Next Milestones)

### 1) Core App Shell
- Confirm navigation is stable across Android, iOS, and web.
- Add a simple loading state in App.tsx (splash or skeleton) for future async boot tasks.
- Add a global error boundary for unhandled runtime errors.

### 2) Theme System (Toggle-Ready)
- Introduce a lightweight theme store (Context or Zustand).
- Persist theme choice (AsyncStorage).
- Add a toggle UI in Settings with three states: Light, Dark, System.
- Wire theme selection to NativeWind and React Navigation theme.

### 3) Reusable UI Kit
- Add button variants (primary, secondary, ghost, danger).
- Add input and form field components with validation states.
- Add list item and empty state components.
- Add badges, chips, and section headers for consistency.

### 4) App Modules (Feature Examples)
- Home: show latest activities or progress cards.
- Explore: show categories or skills list with filters.
- Details: add example data fetch and loading state.
- Settings: add profile placeholder and app info.

### 5) State and Data Layer
- Add a small services layer per feature (e.g., src/services/skills).
- Add query hooks for data fetching (optional: React Query).
- Add typed models in src/types for each feature.
- Create mock data for offline development.

### 6) Firebase Prep
- Add config placeholder and environment variables (app.config or .env).
- Add firebase init module in src/services/firebase.
- Add auth and firestore service stubs.
- Add a feature flag for Firebase enablement.

### 7) Testing and Quality
- Add unit tests for utilities and hooks.
- Add component tests for key UI pieces.
- Add lint rules or formatting setup (optional: Prettier).
- Add a basic CI check for linting.

### 8) Release Readiness
- Set app icons and splash screens.
- Add app metadata (privacy policy, support links).
- Verify Android and iOS build settings.
- Document build/release steps in README.
