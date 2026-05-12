<!--
╔══════════════════════════════════════════════════════════════════════════════╗
║                  ⚠️  MANDATORY — READ BEFORE TOUCHING ANY CODE  ⚠️           ║
╠══════════════════════════════════════════════════════════════════════════════╣
║                                                                              ║
║  This file is the single source of truth for the Skilly App project.        ║
║  It applies to EVERY human developer and AI agent working on this project.  ║
║                                                                              ║
║  RULES:                                                                      ║
║                                                                              ║
║  1. READ THIS ENTIRE DOCUMENT before writing a single line of code.         ║
║     Do not skip sections. Decisions made here prevent wasted work.          ║
║                                                                              ║
║  2. KEEP THIS FILE UPDATED. After completing any phase, task, or making     ║
║     any architectural decision that differs from what is written here,      ║
║     update this file immediately. Future contributors depend on it.         ║
║                                                                              ║
║  3. If you are an AI agent: treat this file as your project briefing.      ║
║     Read it fully at the start of every session. Update it when you make   ║
║     decisions, resolve open questions, or complete phase milestones.        ║
║     Check off completed tasks in the phase checklists ([ ] → [x]).         ║
║                                                                              ║
║  4. DO NOT start Firebase integration until Phase 5 is complete and the    ║
║     frontend is fully stabilized. Firebase prep slots are already built in. ║
║                                                                              ║
║  5. The prototype lives in: skilly-app-prototype/                           ║
║     The production app lives in: src/                                       ║
║     Never copy prototype code directly — migrate it using this plan.        ║
║                                                                              ║
║  Last updated: 2026-05-09                                                   ║
║  Maintained by: Project owner + any AI agent that works on this project    ║
╚══════════════════════════════════════════════════════════════════════════════╝
-->

# Skilly App — Frontend Conversion Roadmap

## Background

The prototype is a **React web app** (React Router v7 + shadcn/ui + Tailwind CSS + lucide-react + sonner toasts). The production target is **React Native + Expo + NativeWind + React Navigation**, which already has a working shell. Every screen must be faithfully translated — same layout, same colors, same flows — with zero web APIs.

> [!IMPORTANT]
> **Firebase will be integrated in a future phase** for authentication, Firestore database, real-time listeners, and cloud storage. Every architecture decision made now — service abstraction, typed models, data hook patterns, AuthContext shape — must be designed so that swapping mock data for Firebase calls requires **only changing the service layer**, never rewriting screens.

---

## 1. App Architecture Overview

```
src/
├── App.tsx                     ← NavigationContainer + theme bootstrap
├── components/
│   ├── ui/                     ← Primitive atoms (AppText, AppButton, Card, Badge, Avatar, Input, Switch, Skeleton, Dialog, EmptyState)
│   └── shared/                 ← Composed reusable pieces (UserCard, SkillBadge, SessionCard, NotificationItem, ReviewCard, TabBar)
├── hooks/
│   ├── useAppTheme.ts
│   └── useToast.ts             ← wraps react-native Toast/Snackbar
├── navigation/
│   ├── RootNavigator.tsx       ← Auth stack + App stack
│   ├── AuthNavigator.tsx       ← Login / Register / ForgotPassword
│   ├── AppNavigator.tsx        ← Bottom tab (Home / Search / Messages / Notifications / Profile)
│   └── DrawerNavigator.tsx     ← Slide-out drawer (Sessions / Requests / Settings / FAQ / Sign Out)
├── screens/
│   ├── auth/                   ← Login, Register, ForgotPassword
│   ├── home/                   ← HomeScreen
│   ├── search/                 ← SearchScreen
│   ├── matches/                ← MatchDetailScreen
│   ├── messages/               ← MessagesScreen, ChatScreen
│   ├── notifications/          ← NotificationsScreen
│   ├── sessions/               ← SessionScheduleScreen
│   ├── content/                ← ContentLibraryScreen, UploadContentScreen
│   ├── ratings/                ← RatingsScreen, RateUserScreen
│   ├── requests/               ← ConnectionRequestsScreen
│   ├── profile/                ← ProfileScreen, EditProfileScreen
│   ├── report/                 ← ReportUserScreen
│   ├── help/                   ← FAQScreen
│   └── settings/               ← SettingsScreen
├── services/
│   └── firebase/               ← index.ts stub (placeholder only)
├── theme/
│   ├── colors.ts               ← Extended palette matching prototype
│   └── navigation.ts           ← React Navigation theme
├── types/
│   ├── navigation.ts           ← All stack/tab param lists
│   └── models.ts               ← Typed data shapes (User, Skill, Session, Message…)
├── data/
│   └── mock/                   ← All mock data extracted from screens
└── utils/
    └── format.ts               ← Date, time, badge helpers
```

---

## 2. Navigation Structure Overview

The prototype uses `createBrowserRouter` with two layouts: `AuthLayout` (unauthenticated) and `MainLayout` (authenticated, with bottom nav + slide drawer).

### React Navigation equivalent

```
RootNavigator (NativeStack)
├── AuthNavigator (NativeStack, headerShown: false)
│   ├── Login
│   ├── Register
│   └── ForgotPassword
└── AppNavigator (Drawer — slides from left)
    └── TabNavigator (BottomTab — 5 tabs)
        ├── Tab: Home         → HomeScreen
        ├── Tab: Search       → SearchScreen
        ├── Tab: Messages     → MessagesScreen
        ├── Tab: Notifications→ NotificationsScreen
        └── Tab: Profile      → ProfileScreen
        (+ nested NativeStack per tab for push screens)
```

**Nested stacks per tab:**

| Tab | Push screens |
|-----|-------------|
| Search | MatchDetailScreen |
| Messages | ChatScreen |
| Profile | EditProfileScreen |
| (Drawer) | SessionScheduleScreen, ConnectionRequestsScreen, ContentLibraryScreen, UploadContentScreen, RatingsScreen, RateUserScreen, ReportUserScreen, FAQScreen, SettingsScreen |

> [!IMPORTANT]
> The prototype's DrawerNav is a **custom slide-in panel** controlled by state (not a real router drawer). In React Native, use `@react-navigation/drawer` + `react-native-gesture-handler` (already installed). The drawer replaces the hamburger-triggered custom panel.

---

## 3. Screen Inventory & Web-to-Native Migration Notes

### Auth Screens

| Screen | Web APIs to Replace |
|--------|-------------------|
| Login | `<input>` → `<TextInput>`, `<form onSubmit>` → `handleSubmit()`, localStorage (remember-me) → AsyncStorage, `<Link>` → `navigation.navigate()` |
| Register | Same as above + localStorage progress save → AsyncStorage |
| ForgotPassword | Same |

**Special patterns to preserve:**
- Real-time password strength indicator (inline state, pure logic — no changes needed)
- Account lockout countdown timer (setInterval — compatible)
- Save & Exit progress (AsyncStorage instead of localStorage)

---

### Home Screen

| Web Element | Native Replacement |
|------------|-------------------|
| CSS Grid `grid-cols-2` | `FlatList numColumns={2}` or `flexWrap: 'wrap'` |
| `<Link to=...>` cards | `Pressable` + `navigation.navigate()` |
| Floating `+` button (fixed pos) | Absolute `Pressable` inside a `View` with `position: 'absolute'` |
| `overflow-hidden` gradient banner | `LinearGradient` from `expo-linear-gradient` |

> [!IMPORTANT]
> `expo-linear-gradient` is NOT currently installed. It is required for the hero banner and several other gradient elements. Add it in Phase 1.

---

### Search Screen

| Web Element | Native Replacement |
|------------|-------------------|
| `<input type="text">` search bar | `TextInput` |
| `SearchableSelect` (custom dropdown) | `@react-native-picker/picker` OR a custom modal picker |
| Filters slide-down | `Animated.View` height animation or conditional render |
| Skeleton loader | Existing `<Skeleton>` component (extend it) |
| `useEffect` simulated load | Compatible as-is |
| Recent searches with dismiss chips | `FlatList` horizontal with `Pressable` chips |
| Confirmation dialog | `Modal` component |

---

### Match Detail Screen

| Web Element | Native Replacement |
|------------|-------------------|
| `useParams` | `route.params.matchId` |
| Profile header with cover image | `ImageBackground` or `LinearGradient` |
| Tabs (Skills Offered / Wanted / Reviews) | Scroll-based sections (no tab needed, already flat in prototype) |
| Modal for connection request | `Modal` |
| `<textarea>` message box | `TextInput multiline` |
| Character count display | State + `Text` |
| Discard changes dialog | Nested `Modal` or `Alert.alert()` |

---

### Messages Screen

| Web Element | Native Replacement |
|------------|-------------------|
| `<Link to="/app/messages/:userId">` rows | `FlatList` + `Pressable` + `navigation.navigate('Chat', {userId})` |
| Badge counts | Absolute positioned `View` |

---

### Chat Screen

| Web Element | Native Replacement |
|------------|-------------------|
| `useRef<HTMLDivElement>` scroll | `useRef<FlatList>` + `flatListRef.current?.scrollToEnd()` |
| `<textarea>` auto-resize | `TextInput multiline` |
| `onKeyDown Enter` to send | Remove (mobile has no keyboard shortcut; use Send button only) |
| `overflow-y-auto` message list | `FlatList inverted` (renders bottom-up like messaging apps) |
| Online indicator dot | Absolute `View` circle |

> [!WARNING]
> `useRef<HTMLDivElement>` and `scrollIntoView()` are **web-only** and will crash on native. Must be replaced with `FlatList.scrollToEnd()`.

---

### Session Schedule Screen

| Web Element | Native Replacement |
|------------|-------------------|
| `<input type="date">` | `@react-native-community/datetimepicker` |
| `<input type="time">` | Same |
| `<input type="url">` | `TextInput keyboardType="url"` |
| CSS transition tabs | `Animated` or just state-driven styling |
| Tooltip on hover (Info icon) | `Modal` or long-press tooltip |
| `Math.random()` conflict simulation | Compatible as-is |

> [!IMPORTANT]
> `@react-native-community/datetimepicker` is NOT currently installed. Required for Session scheduling. Install in Phase 2.

---

### Notifications Screen

| Web Element | Native Replacement |
|------------|-------------------|
| Horizontal scrolling tab bar | `ScrollView horizontal` |
| `overflow-x-auto` tab container | Native `ScrollView horizontal` |
| Section-grouped lists | `SectionList` or grouped `FlatList` |

---

### Profile Screen

| Web Element | Native Replacement |
|------------|-------------------|
| Cover image header | `ImageBackground` or `LinearGradient` |
| `<Link to="/app/ratings">` | `Pressable` + navigate |
| `Object.entries(availability)` | Compatible JS — no changes |
| Star rating row | Custom star row (map + conditionally filled star icons) |
| Sign Out confirmation | `Alert.alert()` OR `Modal` |

---

### Edit Profile Screen

| Web Element | Native Replacement |
|------------|-------------------|
| `<input>`, `<textarea>` | `TextInput` |
| `SearchableSelect` (multi-select skills) | Custom modal multi-select picker |
| Availability day/time toggles | `Switch` + `Pressable` time slots |
| Progress save (localStorage) | AsyncStorage |
| Image upload | `expo-image-picker` |

> [!IMPORTANT]
> `expo-image-picker` is NOT installed. Needed for profile photo upload in EditProfile.

---

### Ratings Screen & RateUser Screen

| Web Element | Native Replacement |
|------------|-------------------|
| Interactive star click | `Pressable` mapped star icons with state |
| `<textarea>` | `TextInput multiline` |

---

### Settings Screen

| Web Element | Native Replacement |
|------------|-------------------|
| Custom `<button>` toggle switch | RN `Switch` component |
| `useTheme()` context | NativeWind `setColorScheme` + existing `useAppTheme` hook |
| Font size selector | State-driven, apply `fontSize` to global `AppText` |
| Language picker | `@react-native-picker/picker` in a modal |
| `ChevronRight` nav rows | `Pressable` + `navigate()` |
| Delete account dialog with text confirm | `Modal` + `TextInput` |
| `toast.success/error` (sonner) | Replace with a lightweight RN toast (see Section 6) |

---

### Content Library & Upload

| Web Element | Native Replacement |
|------------|-------------------|
| File upload input | `expo-document-picker` |
| Video/PDF embeds | `expo-av` (video) + links for PDF |
| Tab-based filter | Horizontal `ScrollView` chips |

> [!IMPORTANT]
> `expo-document-picker` and `expo-av` are NOT installed. Needed for Content module.

---

### Connection Requests, Report User, FAQ

| Web Element | Native Replacement |
|------------|-------------------|
| `<Link>` buttons | `Pressable` + navigate |
| `<details>` accordion (FAQ) | `Animated.View` expand/collapse |
| `useNavigate(-1)` | `navigation.goBack()` |

---

## 4. Reusable Component Strategy

Build these shared atoms/molecules in `src/components/ui/` before touching screens:

| Component | Purpose | Priority |
|-----------|---------|---------|
| `AppButton` | Primary / secondary / ghost / danger variants | 🔴 High |
| `AppInput` | TextInput wrapper with label, error, icon slots | 🔴 High |
| `AppText` | Already exists — extend with variant prop | 🟡 Medium |
| `Avatar` | Gradient circle with initials | 🔴 High |
| `Badge` | Pill-shaped count badge | 🔴 High |
| `SkillBadge` | Category + proficiency chip | 🟡 Medium |
| `Card` | Already exists — add `pressable` prop | 🟡 Medium |
| `ConfirmDialog` | Reusable Modal for destructive confirmations | 🔴 High |
| `Skeleton` | Loading placeholder (already exists — extend) | 🟡 Medium |
| `EmptyState` | Icon + heading + subtext for empty lists | 🟡 Medium |
| `StarRating` | Read-only and interactive variants | 🟡 Medium |
| `ToastService` | Wrap `react-native-toast-message` or similar | 🔴 High |
| `SwitchRow` | Label + description + Switch in a row | 🟡 Medium |
| `ScreenWrapper` | SafeAreaView + scroll + background | 🔴 High |

---

## 5. Styling Strategy — NativeWind

The prototype uses raw Tailwind class strings which are **directly portable** to NativeWind. Key rules:

- **Colors already match**: prototype's `blue-600`, `gray-50`, `yellow-300` etc. are standard Tailwind. Keep them.
- **Replace CSS-only classes**: `fixed`, `sticky`, `hover:`, `focus:ring`, `cursor-*`, `overflow-hidden` (on ScrollView), `h-screen` — these have no effect in NativeWind on native. Use native layout primitives.
- **Gradients**: CSS `bg-gradient-to-*` classes DO NOT work in NativeWind on native. Must use `expo-linear-gradient` `<LinearGradient>` component.
- **Shadows**: `shadow-md`, `shadow-lg` work in NativeWind v4 on Android via `elevation` internally.
- **Extend `tailwind.config.js`**: Add custom color tokens for the app palette so screens can use semantic class names.

```js
// tailwind.config.js additions
theme: {
  extend: {
    colors: {
      brand: {
        DEFAULT: '#2563EB',   // blue-600
        light: '#EFF6FF',
        dark: '#1D4ED8',
      },
      surface: '#F9FAFB',     // gray-50
    }
  }
}
```

---

## 6. State Management Recommendation

> [!NOTE]
> Keep it simple. No Redux, no Zustand yet. Use React Context only where truly cross-cutting. All patterns are chosen specifically to be Firebase-compatible without refactoring.

| Concern | Solution | Firebase Path |
|---------|---------|---------------|
| Auth state | `AuthContext` — `user`, `signIn`, `signOut`, `signUp` stubs | Replace stubs with `firebase/auth` calls; wire `onAuthStateChanged` into context |
| Real-time lists | Custom hooks (`useMessages`, `useSessions`, `useNotifications`, `useRequests`) returning mock data | Replace `useEffect` body with `onSnapshot` listener; return unsubscribe |
| One-shot data | Service functions returning mock data from `src/data/mock/` | Replace with `getDoc`/`getDocs` Firestore calls |
| Theme | NativeWind `setColorScheme` + `useAppTheme` | No change needed |
| Toast | `react-native-toast-message` (replaces `sonner`) | No change needed |
| Screen-local UI state | `useState` inside each screen | No change needed |

---

## 7. Folder Structure Improvements

| Change | Reason |
|--------|--------|
| Add `src/screens/auth/`, `src/screens/home/`, etc. | Matches prototype's domain grouping; scales cleanly |
| Add `src/data/mock/` | Centralizes all mock data; makes Firebase swap trivial |
| Add `src/types/models.ts` | Typed interfaces for User, Skill, Session, Message, Notification |
| Rename `src/navigation/` files to `Auth/App/DrawerNavigator.tsx` | Clearer intent |
| Keep `src/services/firebase/` placeholder | Future integration point |

---

## 8. Dependency Recommendations

### Must Install (Phase 1 & 2)
```bash
npx expo install expo-linear-gradient
npx expo install react-native-toast-message
npx expo install @react-navigation/drawer react-native-gesture-handler react-native-reanimated
```

### Must Install (Phase 3+)
```bash
npx expo install @react-native-community/datetimepicker
npx expo install expo-image-picker
npx expo install expo-document-picker
npx expo install @react-native-async-storage/async-storage
```

### Do NOT Install Yet
- Firebase (Phase 6+)
- React Query (reassess at Phase 5)
- Zustand (reassess at Phase 5)
- expo-av (content playback, Phase 4+)

---

## 9. Performance & Stability Recommendations

| Issue | Fix |
|-------|-----|
| Large screens (Settings: 505 lines, Sessions: 657 lines) | Extract sub-components; don't put all JSX inline |
| Modal re-renders | Wrap modal content in `React.memo` |
| FlatList perf | Always provide `keyExtractor` + `getItemLayout` where possible |
| Chat FlatList | Use `inverted` prop; avoid `scrollIntoView` |
| Search filtering | Use `useMemo` for filtered results |
| Image avatars (initials) | Pre-generate in `Avatar` component, no heavy computation |
| Animated modals | `useNativeDriver: true` on all Animated calls |

---

## 10. Firebase Preparation Strategy (Frontend Only)

Firebase will power **auth, Firestore (database), real-time listeners, and Cloud Storage** in a future phase. The frontend must be architected so the swap requires zero screen rewrites.

### 10a. Service Abstraction Layer

Every data operation goes through a service function. Screens never read mock data directly.

```
src/services/
├── firebase/
│   └── index.ts          ← Firebase app init (placeholder, already exists)
├── auth.ts               ← signIn / signOut / signUp / getCurrentUser
├── users.ts              ← getUser(uid) / updateUser(uid, data)
├── skills.ts             ← getSkills / searchSkills / getSkillById
├── sessions.ts           ← getSessions / proposeSession / acceptSession
├── messages.ts           ← getConversations / getMessages / sendMessage
├── notifications.ts      ← getNotifications / markRead
├── ratings.ts            ← getRatings / submitRating
├── content.ts            ← getContent / uploadContent
└── requests.ts           ← getRequests / acceptRequest / declineRequest
```

**Now:** Each function returns mock data from `src/data/mock/`.
**Later:** Each function makes a Firestore call — screens never change.

### 10b. Real-Time Data Pattern (Listener Stubs)

Firestore real-time updates use `onSnapshot` listeners. Prepare custom hooks with the correct shape:

```ts
// src/hooks/useMessages.ts  (stub — returns mock data today)
export function useMessages(conversationId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODAY: load from mock
    setMessages(mockMessages);
    setLoading(false);

    // FUTURE: replace with:
    // const unsub = onSnapshot(messagesQuery, snap => setMessages(...));
    // return () => unsub();
  }, [conversationId]);

  return { messages, loading };
}
```

Build this hook pattern for: `useMessages`, `useNotifications`, `useSessions`, `useRequests`.
These are the four features that will use **real-time listeners** in Firebase.

### 10c. AuthContext Shape

Design to match Firebase Auth's `User` object:

```ts
interface AuthContextValue {
  user: AppUser | null;         // null = not logged in
  isLoading: boolean;           // true during auth state resolution
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: RegisterData) => Promise<void>;
  signOut: () => Promise<void>;
  // Future: updateProfile, sendPasswordReset, etc.
}
```

`RootNavigator` listens to `user` — shows `AuthNavigator` when null, `AppNavigator` when set. Firebase's `onAuthStateChanged` will slot directly into this pattern.

### 10d. Typed Models (Firebase-aligned)

Define all interfaces in `src/types/models.ts` with field names matching planned Firestore document shapes:

```ts
interface AppUser {
  uid: string;              // Firestore doc ID
  username: string;
  email: string;
  bio?: string;
  location?: string;
  avatarUrl?: string;       // Firebase Storage URL (null until upload)
  offeredSkills: Skill[];
  wantedSkills: SkillRef[];
  availability: Record<string, string[]>;
  rating: number;
  totalExchanges: number;
  createdAt: Date;          // Firestore Timestamp → Date
}

interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;          // Firestore Timestamp
  read: boolean;
}

interface Session {
  id: string;
  participants: [string, string];   // [uid1, uid2]
  skill: string;
  date: Date;
  meetLink: string;
  type: 'trial' | 'full';
  status: 'pending' | 'confirmed' | 'declined';
}
```

### 10e. Environment / Config Slot

Create `app.config.ts` (rename from `app.json`) with Firebase config keys as commented placeholders:

```ts
extra: {
  // firebase: {
  //   apiKey: process.env.FIREBASE_API_KEY,
  //   authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  //   projectId: process.env.FIREBASE_PROJECT_ID,
  //   storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  //   messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  //   appId: process.env.FIREBASE_APP_ID,
  // }
}
```

### 10f. Firestore Collections Planned

Plan the collection structure now so model fields match:

| Collection | Real-time? | Notes |
|-----------|-----------|-------|
| `users/{uid}` | No | Profile data |
| `conversations/{id}/messages` | **Yes** | Chat — `onSnapshot` |
| `sessions/{id}` | **Yes** | Status updates — `onSnapshot` |
| `notifications/{uid}/items` | **Yes** | Push notifications |
| `connectionRequests/{id}` | **Yes** | Accept/decline in real time |
| `skills/{id}` | No | Skill catalogue |
| `ratings/{id}` | No | Post-session ratings |
| `content/{id}` | No | Uploaded files/links |

---

## 11. Risks & Issues Found in Prototype

| Risk | Severity | Notes |
|------|---------|-------|
| `scrollIntoView()` in Chat.tsx | 🔴 CRASH | Web-only API. Replace with `FlatList.scrollToEnd()` |
| `localStorage` in Register.tsx & Login.tsx | 🟠 HIGH | Replace with `AsyncStorage` |
| `window`/DOM refs (`HTMLDivElement`, `HTMLInputElement`) | 🟠 HIGH | Will crash; use RN ref types |
| `<input type="date">` / `<input type="time">` in Sessions | 🟠 HIGH | No native equivalent; needs DateTimePicker |
| `href` external links (`meet.google.com`) in Sessions | 🟡 MEDIUM | Replace `<a href>` with `Linking.openURL()` |
| `sonner` toast library | 🟡 MEDIUM | Web-only; remove and use `react-native-toast-message` |
| CSS `position: fixed` (floating + button, modals) | 🟡 MEDIUM | Use RN `position: 'absolute'` + `Modal` component |
| `lucide-react` icons | 🟡 MEDIUM | These are SVG web icons. Use `@expo/vector-icons` (Ionicons/MaterialIcons) OR install `lucide-react-native` |
| Hover states (`hover:bg-*`) | 🟢 LOW | No effect on native — safe to leave, won't break |
| `bg-gradient-to-*` NativeWind classes | 🟠 HIGH | Don't render gradients on native; need `LinearGradient` |
| `SearchableSelect` custom component | 🟡 MEDIUM | Web dropdown; replace with modal picker |
| `ScrollToTop` utility component | 🟢 LOW | Web-only scroll behavior; safe to remove entirely |
| `<textarea>` elements | 🟡 MEDIUM | Replace with `TextInput multiline` |
| `useNavigate(-1)` | 🟢 LOW | Replace with `navigation.goBack()` |
| `Object.entries()` on availability data | 🟢 LOW | JS — compatible as-is |

> [!WARNING]
> **lucide-react** (web) vs **lucide-react-native** (mobile) are different packages. The prototype imports from `lucide-react`. You must either install `lucide-react-native` (recommended for 1:1 icon parity) OR map each icon to `@expo/vector-icons`. Do not mix both.

---

## 12. Recommended Execution Order

Build foundation first, then features in dependency order:

1. Navigation skeleton (all screens registered, placeholder content)
2. Shared UI kit atoms
3. Auth screens (Login → Register → ForgotPassword)
4. Home screen
5. Search + Match Detail
6. Profile + Edit Profile
7. Messages + Chat
8. Notifications
9. Sessions
10. Connection Requests
11. Ratings + Rate User
12. Content Library + Upload
13. Settings
14. Report User + FAQ
15. Drawer polish + badge counts
16. Global error boundary + loading states

---

## 13. Phased Milestones

### Phase 1 — Foundation 
- [x] Install missing deps (`expo-linear-gradient`, `react-native-toast-message`, `@react-navigation/drawer`)
- [x] Replace icon library decision: install `lucide-react-native` or map to Ionicons
- [x] Rebuild navigation: `AuthNavigator` + `AppNavigator` (BottomTab, 5 tabs) + `DrawerNavigator`
- [x] Update `src/types/navigation.ts` with all param lists
- [x] Create `src/types/models.ts`
- [x] Create `src/data/mock/` files
- [x] Build `ScreenWrapper`, `AppButton`, `AppInput`, `Avatar`, `Badge`, `ConfirmDialog`, `ToastService`
- [x] Wire `AuthContext` stub

### Phase 2 — Auth & Home 
- [x] LoginScreen
- [x] RegisterScreen (with AsyncStorage progress save)
- [x] ForgotPasswordScreen
- [x] HomeScreen (hero banner with LinearGradient, explore grid, floating FAB)

### Phase 3 — Core Features 
- [x] SearchScreen (filter panel, skeleton, recent searches)
- [x] MatchDetailScreen (profile header, modal request, discard dialog)
- [x] ProfileScreen (cover header, reviews, sign out dialog)
- [x] EditProfileScreen (multi-field form, availability, AsyncStorage draft)

### Phase 4 — Communication 
- [x] MessagesScreen (conversation list)
- [x] ChatScreen (inverted FlatList, auto-scroll, multiline input)
- [x] NotificationsScreen (tabbed sections, badge counts)
- [x] ConnectionRequestsScreen

### Phase 5 — Secondary Features 
- [x] SessionScheduleScreen (DateTimePicker, proposal modal, conflict UI)
- [x] RatingsScreen + RateUserScreen
- [x] ContentLibraryScreen + UploadContentScreen
- [x] SettingsScreen (Switch toggles, theme, delete account dialog)
- [x] ReportUserScreen + FAQScreen (accordion)

### Phase 6 — Polish 
- [x] Drawer badge counts wired to state
- [x] Global error boundary in App.tsx
- [x] Loading/splash state
- [x] App icons + splash screen assets
- [x] Final NativeWind pass (audit web-only classes)
- [x] Android-specific safe area testing
- [x] Replicate exact Skilly web prototype UI for the Drawer Navigation (gradient profile, stats, active states)
- [x] Replicate exact Skilly web prototype UI for the Login Screen (layout, alerts, logo)

### Phase 7 — Firebase Integration

> **Status**: 🟡 In Progress — Firebase SDK installed, `.env` populated, `src/services/firebase/index.ts` initialized.

#### 7a. Firebase Infrastructure (✅ Done)
- [x] Install `firebase` SDK via `npx expo install firebase`
- [x] Create `src/services/firebase/index.ts` with singleton init, env validation, typed exports (`auth`, `db`, `rtdb`, `storage`)
- [x] Create `.env` with project credentials (gitignored)
- [x] Create `.env.example` as onboarding template for future devs

#### 7b. Authentication (✅ Done)
- [x] Replace `AuthContext` mock with Firebase Auth (`signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `sendPasswordResetEmail`)
- [x] Subscribe to `onAuthStateChanged` to persist session across app restarts (no more mock `setTimeout`)
- [x] On sign-up, create Firestore user document at `/users/{uid}`
- [x] Wire `signOut` to `firebase/auth` `signOut()`
- [x] Handle `ForgotPasswordScreen` via `sendPasswordResetEmail`

#### 7c. User Profiles (Firestore) (✅ Done)
- [x] Create `src/services/firebase/userService.ts`
- [x] `getUser(uid)`, `updateUser(uid, data)` using `getDoc` / `updateDoc`
- [x] Profile photo upload to Firebase Storage → save `avatarUrl` in Firestore
- [x] Replace `mockUser` in `ProfileScreen`, `EditProfileScreen`, and `CustomDrawerContent`

#### 7d. Search / Discovery (Firestore) (✅ Done)
- [x] Create `src/services/firebase/searchService.ts`
- [x] Query `/users` collection with Firestore `where` + `orderBy('rating')` filters
- [x] Store recent searches in AsyncStorage (client-side only)
- [x] Replace hardcoded `searchResults` array in `SearchScreen`

#### 7e. Connection Requests (Firestore) (✅ Done)
- [x] Create `src/services/firebase/requestService.ts`
- [x] `sendRequest(fromUid, toUid, message, skill)` → creates doc in `/connectionRequests`
- [x] `getMyRequests(uid)` → live `onSnapshot` listener for real-time badge count
- [x] `updateRequestStatus(requestId, status)` → accept / decline
- [x] On accept → auto-create conversation entry in Realtime DB
- [x] Replace all mock data in `ConnectionRequestsScreen`

#### 7f. Messaging (Realtime Database) (✅ Done)
- [x] Create `src/services/firebase/messageService.ts`
- [x] Conversation metadata: `/conversations/{conversationId}` in RTDB
- [x] Messages: `/conversations/{conversationId}/messages/{messageId}` with `onChildAdded` listener
- [x] `sendMessage(conversationId, senderId, text)` via RTDB `push()`
- [x] Mark messages read: decrement `unreadCount` in conversation node
- [x] Replace all mock data in `MessagesScreen` and `ChatScreen`

#### 7g. Sessions (Firestore) (✅ Done)
- [x] Create `src/services/firebase/sessionService.ts`
- [x] `proposeSession(data)` → creates doc in `/sessions`
- [x] `getMySessions(uid)` → `onSnapshot` listener filtering by `participants` array
- [x] `updateSessionStatus(sessionId, status)` → accept / decline / confirm

#### 7h. Notifications (Firestore) (✅ Done)
- [x] Create `src/services/firebase/notificationService.ts`
- [x] Notifications at `/notifications/{uid}/items/{notifId}` sub-collection
- [x] `onSnapshot` listener for real-time badge count in tab bar
- [x] `markAllRead(uid)` → Firestore batch update
- [x] Replace mock data in `NotificationsScreen`

#### 7i. Content Library (Firestore + Storage) (✅ Done)
- [x] Create `src/services/firebase/contentService.ts`
- [x] Upload files to Firebase Storage via `uploadBytesResumable()` with live progress callback
- [x] Save metadata to `/content/{contentId}` in Firestore
- [x] Real-time subscriptions for My Uploads, Available, and Trash tabs
- [x] Soft-delete / restore without permanent data loss (30-day trash window)
- [x] Replaced all mock data in `ContentLibraryScreen` and `UploadContentScreen`
- [x] Real `expo-document-picker` integration for file selection

#### 7j. Ratings (Firestore) (✅ Done)
- [x] Create `src/services/firebase/ratingService.ts`
- [x] `submitRating(data)` → write to `/ratings/{ratingId}` and update `users/{uid}.rating` atomically via transaction
- [x] `getRatingsForUser(uid)` → query `/ratings` where `toUserId == uid`
- [x] Replace mock data in `RateUserScreen`

#### 7k. Reports (Firestore) (✅ Done)
- [x] Write reports to `/reports/{reportId}` (user write, admin read only)
- [x] Wire up `ReportUserScreen` form submit button

#### 7l. Cleanup (✅ Done)
- [x] Removed all `import { mockUser, mockSessions, ... }` references from all screens
- [x] `src/data/mock/index.ts` retained as reference only (no screen imports it)
- [x] All service functions use TypeScript-typed interfaces

---

## 16. Firebase Database Schema

This is the definitive schema for all data stored across Firebase services.

---

### Firestore Collections

#### `/users/{uid}`
Written on sign-up. Updated via `EditProfileScreen`.

```
uid            string        Firebase Auth UID (= document ID)
email          string        From Firebase Auth
username       string        Unique handle  e.g. "alexm"
name           string        Display name
bio            string
location       string
avatarUrl      string|null   Firebase Storage download URL
offeredSkills  array
  - id           string      UUID generated client-side
  - title        string      "Web Development"
  - category     string      "Programming"
  - proficiency  string      "Beginner" | "Intermediate" | "Advanced"
  - description  string
wantedSkills   array
  - title        string
  - category     string
availability   map           { "Monday": ["9:00 AM - 12:00 PM"] }
rating         number        Computed average (updated atomically on each rating)
totalExchanges number        Incremented when a session is marked "completed"
isActive       boolean
createdAt      Timestamp
updatedAt      Timestamp
```

**Firestore indexes needed:**
- `offeredSkills.category` ASC + `rating` DESC (for Search filtering)

---

#### `/connectionRequests/{requestId}`
Created when User A taps "Connect" on User B's match detail.

```
id             string        Auto-generated document ID
fromUserId     string        UID of the sender
toUserId       string        UID of the target user
message        string        Intro message
skill          string        Skill they want to exchange
status         string        "pending" | "accepted" | "declined"
createdAt      Timestamp
updatedAt      Timestamp
```

**Firestore indexes needed:**
- `toUserId` ASC + `status` ASC + `createdAt` DESC
- `fromUserId` ASC + `status` ASC + `createdAt` DESC

---

#### `/sessions/{sessionId}`
Covers both pending proposals and confirmed sessions.

```
id             string
proposedBy     string        UID who created the proposal
participants   array[2]      [teacherUid, studentUid]
skill          string
date           Timestamp     Proposed date+time of session
meetLink       string        Google Meet URL
type           string        "trial" | "full"
status         string        "pending" | "confirmed" | "declined" | "completed"
createdAt      Timestamp
updatedAt      Timestamp
```

**Firestore indexes needed:**
- `participants` ARRAY_CONTAINS + `status` ASC + `date` ASC

---

#### `/ratings/{ratingId}`
Created when a user rates another after a completed session.

```
id             string
sessionId      string
fromUserId     string        Who gave the rating
toUserId       string        Who received the rating
rating         number        1–5
comment        string
skill          string        Skill the session was about
createdAt      Timestamp
```

**Firestore indexes needed:**
- `toUserId` ASC + `createdAt` DESC

---

#### `/notifications/{uid}/items/{notifId}`
Sub-collection per user. Written by service calls when key events occur.

```
id             string
type           string        "request" | "session_reminder" | "content" | "rating" | "system"
title          string
message        string
read           boolean
relatedId      string        requestId / sessionId / contentId
relatedType    string        "connectionRequest" | "session" | "content"
fromUserId     string|null   UID of sender (null for system notifications)
createdAt      Timestamp
```

---

#### `/content/{contentId}`
Metadata for items uploaded to the Content Library.

```
id             string
teacherId      string        UID of the uploader
recipientId    string|null   Target student UID (null = public/all matches)
title          string
description    string
type           string        "Video" | "PDF" | "Link"
url            string        Storage download URL or external link
storagePath    string|null   Firebase Storage path (used for deletion)
tags           array[string]
uploadedAt     Timestamp
```

**Firestore indexes needed:**
- `teacherId` ASC + `uploadedAt` DESC

---

#### `/reports/{reportId}`
One-way write by any authenticated user. Admin reads only.

```
id             string
reportedBy     string        UID of reporter
reportedUserId string        UID of the reported user
reason         string        Selected reason category
details        string        Free-text description
status         string        "pending" | "reviewed"
createdAt      Timestamp
```

---

### Realtime Database Structure

Only used for **chat messages** to achieve sub-100ms delivery latency.

```
/conversations
  /{conversationId}                         ← sorted UIDs joined: "uid1_uid2"
    /participants
      /{uid1}: true
      /{uid2}: true
    /lastMessage
      /text:      "See you then!"
      /senderId:  "uid1"
      /timestamp: 1715000000000
    /unreadCount
      /{uid1}: 0
      /{uid2}: 2
    /messages
      /{messageId}                          ← auto-generated via push()
        /senderId:  "uid1"
        /text:      "Hello!"
        /timestamp: 1715000000000
        /read:      false
```

> **Convention**: `conversationId = [uid1, uid2].sort().join('_')` — deterministic and unique per pair.

---

### Firebase Storage Structure

```
skilly-app-f1c67.firebasestorage.app/
├── avatars/
│   └── {uid}/
│       └── profile.jpg           ← User profile photo (overwritten on update)
└── content/
    └── {uid}/
        └── {filename}            ← PDFs / videos uploaded to content library
```

---

## 17. Service Layer Architecture

All screens talk to **hooks**. Hooks call **service functions**. Service functions call **Firebase**.
Screens are **never modified** when switching from mock to live data.

```
Screen  →  useHook()  →  serviceFunction()  →  Firebase SDK
```

### Service Files to Create

| File | Responsibility |
|------|---------------|
| `src/services/firebase/index.ts` | ✅ Done — Singleton init, typed exports |
| `src/services/firebase/authService.ts` | signIn, signUp, signOut, resetPassword |
| `src/services/firebase/userService.ts` | getUser, updateUser, uploadAvatar |
| `src/services/firebase/searchService.ts` | searchUsers by skill / category / level |
| `src/services/firebase/requestService.ts` | sendRequest, getRequests, updateStatus |
| `src/services/firebase/sessionService.ts` | proposeSession, getSessions, updateStatus |
| `src/services/firebase/messageService.ts` | getConversations, sendMessage, markRead |
| `src/services/firebase/notificationService.ts` | getNotifications, markRead, markAllRead |
| `src/services/firebase/contentService.ts` | uploadContent, getContent, deleteContent |
| `src/services/firebase/ratingService.ts` | submitRating, getRatings |
| `src/services/firebase/reportService.ts` | submitReport |

### Hooks to Create / Update

| Hook File | Feeds Into |
|-----------|-----------|
| `src/contexts/AuthContext.tsx` | All auth screens, global session state |
| `src/hooks/useProfile.ts` | ProfileScreen, EditProfileScreen, DrawerContent |
| `src/hooks/useSearch.ts` | SearchScreen, MatchDetailScreen |
| `src/hooks/useRequests.ts` | ConnectionRequestsScreen, MatchDetailScreen, tab badge |
| `src/hooks/useSessions.ts` | SessionScheduleScreen, HomeScreen |
| `src/hooks/useMessages.ts` | MessagesScreen |
| `src/hooks/useChat.ts` | ChatScreen |
| `src/hooks/useNotifications.ts` | NotificationsScreen, tab badge |
| `src/hooks/useContent.ts` | ContentLibraryScreen, UploadContentScreen |
| `src/hooks/useRatings.ts` | RatingsScreen, RateUserScreen |

---

## 14. Complexity Estimates

| Module | Complexity | Key Challenge |
|--------|-----------|--------------|
| Login | 🟢 Low | AsyncStorage, validation logic (pure JS) |
| Register | 🟡 Medium | Progress save, password checker |
| ForgotPassword | 🟢 Low | Simple form |
| Home | 🟢 Low | Grid layout, LinearGradient, FAB |
| Search | 🟡 Medium | Filter panel animation, custom picker |
| MatchDetail | 🟡 Medium | Nested modals, profile header layout |
| Messages | 🟢 Low | List with badges |
| Chat | 🟠 High | Inverted FlatList, keyboard avoidance, auto-scroll |
| Notifications | 🟡 Medium | Tabbed SectionList, badge counts |
| Sessions | 🔴 High | DateTimePicker, conflict detection, proposal modal |
| Profile | 🟡 Medium | Cover header, availability grid |
| EditProfile | 🔴 High | Multi-field form, multi-select skills, image picker |
| Ratings | 🟢 Low | Star interaction, list |
| RateUser | 🟢 Low | Star picker, textarea |
| ContentLibrary | 🟠 High | File types, filters, media preview |
| UploadContent | 🟡 Medium | Document picker, form |
| Settings | 🟡 Medium | Switch rows, modals, theme wiring |
| ReportUser | 🟢 Low | Simple form |
| FAQ | 🟢 Low | Accordion animation |
| Navigation | 🟡 Medium | Drawer + tabs + nested stacks + param types |

---

## 15. Blockers / Missing Assets

| Blocker | Action Required |
|---------|----------------|
| No app icon / splash image | Source or generate before Phase 6 |
| No real user photos | Prototype uses initials-only avatars — acceptable for now |
| `expo-linear-gradient` not installed | Install before starting Phase 1 |
| `@react-navigation/drawer` not installed | Install before starting Phase 1 |
| `lucide-react-native` decision pending | Decide before any screen work begins |
| `@react-native-community/datetimepicker` not installed | Install before Phase 5 (Sessions) |
| `expo-image-picker` not installed | Install before Phase 5 (EditProfile) |
| `@react-native-async-storage/async-storage` not installed | Install before Phase 2 (Register) |
| `react-native-toast-message` not installed | Install before Phase 1 (replaces sonner) |

---

## Open Questions

> [!IMPORTANT]
> **Icon library**: Should we use `lucide-react-native` for 1:1 icon parity with the prototype, or map to Expo's `@expo/vector-icons`? `lucide-react-native` will be a smaller delta but requires a new install. Recommend `lucide-react-native`.

> [!IMPORTANT]
> **Onboarding carousel**: The prototype has an `OnboardingCarousel.tsx` component but it is NOT wired into routes. Should it appear before Login on first launch? If yes, it needs to be added to Phase 2 with `expo-splash-screen` or a separate onboarding stack.

> [!IMPORTANT]
> **Bottom tab count**: The prototype bottom nav has 5 tabs (Home, Search, Messages, Notifications, Profile). The current RN TabNavigator has only 3 (Home, Explore, Settings). The existing screens `ExploreScreen`, `SettingsScreen`, `DetailsScreen`, `ModalScreen` will all be replaced. Confirm this is acceptable before starting.

> [!NOTE]
> **Dark mode**: Prototype has a working dark mode toggle in Settings via `ThemeContext`. The RN app currently forces light mode. The plan keeps light-mode-forced for now and adds the toggle later (already documented in PROJECT-STATUS.md).

---

## 17. Phase 8 — Post-Migration Fixes

These fixes address issues found during the post-migration phase to ensure consistency and real-time data flow.

### 8a. Profile Synchronization (✅ Done)
- [x] Convert `AuthContext` user fetching to `onSnapshot` for real-time updates.
- [x] Remove redundant `useEffect` fetching in `ProfileScreen.tsx`.
- [x] Verify that editing in `EditProfileScreen` reflects immediately in `ProfileScreen`.

### 8b. Dynamic Match Details (✅ Done)
- [x] Replace hardcoded dummy data in `MatchDetailScreen.tsx`.
- [x] Implement `useEffect` to fetch user data via `matchId` route param.
- [x] Add loading indicators for profile fetching.
- [x] Verify consistency across Search -> MatchDetail flow.

### 8c. Request Logic & Connection Handling (✅ Done)
- [x] Implement real `sendConnectionRequest` in `MatchDetailScreen.tsx`.
- [x] Check for existing requests to disable "Connect" button if already sent.
- [x] Ensure "Rate User" only shows connected users.

### 8d. Profile Enhancements (✅ Done)
- [x] Remove dummy reviews from `ProfileScreen.tsx` and fetch real ones.
- [x] Add "Working Hours" (availability) field to `EditProfileScreen.tsx`.

### 8e. Search Refinement (✅ Done)
- [x] Filter out the current user from search results/recommended matches.

### 8f. Feedback Anonymity (✅ Done)
- [x] Ensure ratings/feedback are displayed anonymously to the receiver.

---

## 18. Phase 9 — Live Badges, Notifications & Connection Requests Polish

> [!IMPORTANT]
> **Current problems:**
> - Tab badges (`tabBarBadge`) are **hardcoded** static numbers (Messages: 2, Alerts: 3). They never update.
> - Connection Requests screen is functional but **does not match the prototype design** (missing skill pills, wrong button style/order, no pending count subtitle, no "View Profile" button, wrong avatar style).
> - Session propose/accept events may not be creating Firestore notifications.

### 9a — Live Notification Badge (Alerts tab)

**Problem:** `tabBarBadge: 3` is hardcoded in `TabNavigator.tsx`.

**Fix:**
- Create `src/contexts/BadgeContext.tsx` which subscribes to `notifications/{uid}/items` via `subscribeToNotifications` and sums all `!read` entries → `unreadNotificationCount`.
- Wire `TabNavigator` to read this count. Show `undefined` (hides badge) when 0.

**Files:**
- **[NEW]** `src/contexts/BadgeContext.tsx`
- **[MODIFY]** `src/navigation/TabNavigator.tsx`
- **[MODIFY]** `src/App.tsx` — wrap with `<BadgeProvider>`

### 9b — Live Message Badge (Messages tab)

**Problem:** `tabBarBadge: 2` is hardcoded.

**Fix:**
- In `BadgeContext`, also call `subscribeToConversations(uid, ...)` and sum `unreadCount[uid]` across all conversations → `unreadMessageCount`.

**Files:**
- **[MODIFY]** `src/contexts/BadgeContext.tsx`
- **[MODIFY]** `src/navigation/TabNavigator.tsx`

### 9c — Connection Requests Screen — Prototype Fidelity

**Problems vs prototype:**
1. Missing **pending count subtitle** ("3 pending requests")
2. Missing **italic quoted message bubble** (blue-50 background with border)
3. Missing **skill exchange pills** ("Offers: X → Wants: Y")
4. Wrong **button order** — prototype: Accept (green solid) | Decline (red border) | View Profile (blue border)
5. Missing **"View Profile"** navigation button
6. **Avatar style wrong** — prototype uses blue-to-purple gradient

**Data gap:** `ConnectionRequest` only stores `skill` (offered skill). Need to also store `wantedSkill` (the requester's first wanted skill).

**Files:**
- **[MODIFY]** `src/screens/requests/ConnectionRequestsScreen.tsx` — full UI rewrite
- **[MODIFY]** `src/services/firebase/requestService.ts` — add `wantedSkill` to interface + `sendRequest`
- **[MODIFY]** `src/screens/search/MatchDetailScreen.tsx` — pass `wantedSkill` when calling `sendRequest`

### 9d — Session Notifications

**Verification:**
- [x] `sendRequest` → creates notification for recipient ✅
- [x] `updateRequestStatus` accepted → creates notification for sender ✅
- [ ] Session proposed → creates `session_reminder` notification for recipient
- [ ] Session accepted → creates `session_reminder` notification for proposer

**Files:**
- **[MODIFY]** `src/services/firebase/sessionService.ts`

---

### Phase 9 Execution Order

| Step | Task |
|------|------|
| 9a + 9b | Create `BadgeContext`, wire both badges in `TabNavigator` |
| 9c | Rewrite Connection Requests UI to match prototype |
| 9c | Add `wantedSkill` to request service + `MatchDetailScreen` |
| 9d | Add session notifications to `sessionService.ts` |

---

## 19. Phase 10 — Profile Reviews, Rate User Name, Availability Pickers & Sessions Screen

> [!IMPORTANT]
> **Current problems:**
> - Profile reviews section fetches real Firestore data but displays reviewer as "Anonymous User" + initials `AN` — should show `"Anonymous"` with a generic icon consistently.
> - Rate User screen shows raw `User ID: abc123...` instead of the connected user's real name when the current user was the original sender of the connection request.
> - Weekly Availability in Edit Profile uses free-text inputs — no validation, no structure. Should use day pill selectors + predefined time slot chips.
> - Sessions → Schedule tab shows a placeholder info box instead of the real list of accepted connections. Proposal modal uses raw `YYYY-MM-DD` / `HH:MM` text inputs.

### 10a — Rate User Screen: Show Real Connected User Names

**Problem:** `RateUserScreen.tsx` only has `conn.fromUserName` available. When the current user is the sender of a connection request, the recipient's name is not stored — falls back to `User ID: abc123...`.

**Fix:**
- Add `toUserName` field to `ConnectionRequest` interface and `sendRequest()` function in `requestService.ts`.
- Pass `userDetail.name` as `toUserName` from `MatchDetailScreen.tsx` when calling `sendRequest`.
- In `RateUserScreen`, derive `otherUserName` from `conn.fromUserName` (if receiver) or `conn.toUserName` (if sender). Show real name + correct avatar initials.

**Files:**
- **[MODIFY]** `src/services/firebase/requestService.ts`
- **[MODIFY]** `src/screens/search/MatchDetailScreen.tsx`
- **[MODIFY]** `src/screens/ratings/RateUserScreen.tsx`

### 10b — Profile Reviews: Consistent Anonymous Display

**Problem:** `ProfileScreen.tsx` renders `review.fromUserName` (stored as `"Anonymous User"`) with initials `AN`. Should show a clean, intentional anonymous display.

**Fix:**
- Reviewer name → always show `"Anonymous"` (never expose stored name on profile)
- Avatar → generic `?` silhouette icon instead of initials
- Keep: star rating, date, comment text, skill tag

**Files:**
- **[MODIFY]** `src/screens/profile/ProfileScreen.tsx`

### 10c — Weekly Availability: Day & Time Slot Pickers

**Problem:** Both day and time fields in `EditProfileScreen.tsx` are free-text `AppInput` components. Users must type "Monday" and "9:00 AM - 5:00 PM" with no validation or guidance.

**Fix:**
- **Day picker:** 7 selectable pill chips (Mon Tue Wed Thu Fri Sat Sun). Multiple days can be selected.
- **Time slot picker:** Predefined chips — Morning (8am, 9am, 10am, 11am), Afternoon (12pm, 1pm, 2pm, 3pm, 4pm), Evening (5pm, 6pm, 7pm, 8pm). Multiple slots can be selected per day.
- Tapping "Add Hours" saves all selected (day → time[]) pairs to `availability` state.

**Files:**
- **[MODIFY]** `src/screens/profile/EditProfileScreen.tsx`

### 10d — Sessions: Schedule Tab with Real Connections List

**Problem:** The "Schedule" tab currently shows a static placeholder info box. The prototype shows a list of accepted connections, each with a "Propose Session" button that opens the proposal modal pre-filled with that user's info.

**Fix:**
- In `SessionScheduleScreen.tsx`, call `getAcceptedConnections(uid)` and resolve the other user's name for each connection.
- Render a card per connection showing avatar, name, shared skill, and "Propose Session" button.
- On button press: set `proposalTargetUid`, `proposalTargetName`, and pre-fill `skill` from the connection, then open the modal.
- Pass `proposedByName: user.name || user.username` when calling `proposeSession()`.

**Files:**
- **[MODIFY]** `src/screens/sessions/SessionScheduleScreen.tsx`

### 10e — Sessions: Proposal Modal Date & Time Pickers

**Problem:** Date is a plain text field requiring `YYYY-MM-DD` format. Time is a plain text field requiring `HH:MM` 24h format. Both are error-prone.

**Fix:**
- **Date field:** Use `@react-native-community/datetimepicker` (bundled with Expo) as a native date picker. On Android it shows a calendar dialog; on iOS a spinner. Show formatted selected date with a ✅ indicator.
- **Time field:** Replace with **predefined time slot chips** in a horizontal scroll view (8:00 AM through 8:00 PM in 1-hour steps). Tapping a chip sets the time.

**Files:**
- **[MODIFY]** `src/screens/sessions/SessionScheduleScreen.tsx`

---

### Phase 10 Execution Order

| Step | Task | Files | Status |
|------|------|-------|--------|
| 10a | Add `toUserName` to request service + pass from MatchDetail | `requestService.ts`, `MatchDetailScreen.tsx` | ✅ Done |
| 10a | Fix Rate User screen — show real names | `RateUserScreen.tsx` | ✅ Done |
| 10b | Fix Profile reviews — anonymous display | `ProfileScreen.tsx` | ✅ Done |
| 10c | Replace availability free-text with day/time pickers | `EditProfileScreen.tsx` | ✅ Done |
| 10d | Rewrite Schedule tab with real connections list | `SessionScheduleScreen.tsx` | ✅ Done |
| 10e | Replace date/time text inputs with pickers in proposal modal | `SessionScheduleScreen.tsx` | ✅ Done |

---

## 20. Phase 11 — Upload Fix, Session Time Picker, Meet Link & Remove Availability

> [!IMPORTANT]
> **Problems to solve:**
> - **Upload fails** with a Firebase error — Storage Security Rules are likely rejecting unauthenticated/unverified writes. Fix the rules and the `fetch → blob` approach for React Native.
> - **Propose Session time picker** should be a native clock (time mode `DateTimePicker`) instead of many chip options.
> - **Google Meet link** should be auto-generated (a unique random room URL on `meet.google.com`) rather than requiring user to manually paste one.
> - **Weekly Availability section** should be removed entirely from `EditProfileScreen` — not needed.

### 11a — Fix Upload (Firebase Storage Error)

**Root cause:** React Native's `fetch(localUri).blob()` approach does not work reliably on Android (the URI is a local file path, not a network URL). We must use `expo-file-system` to read the file as a base64 blob, then upload via `uploadBytesResumable` from a `Uint8Array`.

**Fix:**
- In `contentService.ts`, replace `fetch(uri).blob()` with `expo-file-system` `readAsStringAsync(uri, { encoding: 'base64' })` → decode → `Uint8Array`.
- This is the standard Expo-compatible Firebase Storage upload pattern.

**Files:**
- **[MODIFY]** `src/services/firebase/contentService.ts`

### 11b — Propose Session: Native Time Picker (Clock)

**Root cause:** Current implementation renders 13 chip buttons for time selection. The plan asked for a clock picker.

**Fix:**
- Replace time chips in the proposal modal with a `DateTimePicker` in `mode="time"` triggered by a tap on a time display button (same pattern as the date picker).

**Files:**
- **[MODIFY]** `src/screens/sessions/SessionScheduleScreen.tsx`

### 11c — Auto-generate Google Meet Link

**Fix:**
- Generate a unique pseudo-Meet URL: `https://meet.google.com/xxx-xxxx-xxx` with random consonant/vowel syllables (matching Google Meet's naming pattern).
- Auto-populate the Meet Link field on modal open, but keep it editable if user wants to paste a real link.

**Files:**
- **[MODIFY]** `src/screens/sessions/SessionScheduleScreen.tsx`

### 11d — Remove Weekly Availability from Edit Profile

**Fix:**
- Remove the entire Weekly Availability card (lines 371–454) from `EditProfileScreen.tsx`.
- Remove associated state: `showAddAvailability`, `selectedDays`, `selectedTimes`, `availability`, `handleAddAvailability`.
- Remove `availability` from the save payload sent to Firestore.
- Remove the `DAYS_OF_WEEK` and `TIME_SLOTS` constants.

**Files:**
- **[MODIFY]** `src/screens/profile/EditProfileScreen.tsx`

---

### Phase 11 Execution Order

| Step | Task | Files | Status |
|------|------|-------|--------|
| 11a | Fix upload — use expo-file-system base64 approach | `contentService.ts` | ✅ Done |
| 11b | Replace time chips with native clock `DateTimePicker` | `SessionScheduleScreen.tsx` | ✅ Done |
| 11c | Auto-generate Google Meet link on modal open | `SessionScheduleScreen.tsx` | ✅ Done |
| 11d | Remove Weekly Availability section from Edit Profile | `EditProfileScreen.tsx` | ✅ Done |

---

## 21. Phase 12 — Multi-fix: Profile, Sessions, Upload, Chat & Connection Request Modal

> [!IMPORTANT]
> **Problems to solve:**
> 1. **Profile: Remove Weekly Availability** — Still showing on `ProfileScreen` (was only removed from Edit, not view).
> 2. **Sessions: Hide "Propose" after already proposed** — Once a session is proposed to a connection, the "Propose" button should be replaced with a "Proposed" badge.
> 3. **Upload: `atob` not defined** — `atob` is not globally available in React Native's Hermes JS engine. Must use a `Buffer` or manual base64-to-bytes conversion.
> 4. **Connection button: "Connection Sent" state** — After sending a request, the button currently shows "Connected" (green). It should say "Request Sent" (grey/yellow) since they're not yet actually connected.
> 5. **Chat: Keyboard covers messages** — `KeyboardAvoidingView` with `behavior='padding'` works on iOS but not Android. Must use `behavior='height'` on Android or use `KeyboardAvoidingView` wrapping only the input.
> 6. **No skill → cannot request** — If the logged-in user has no offered skills, they should not be able to send a connection request. Show a warning/redirect to Edit Profile instead.
> 7. **Connection Request Modal redesign** — Match the prototype: Show the sender's name, message, time, skill tags (Offers: X, Wants: Y) with Accept/Decline/View Profile buttons.

### 12a — Profile: Remove Weekly Availability Card
**Fix:** Delete the Weekly Availability `View` block (lines 144–158) from `ProfileScreen.tsx`.
**Files:** `src/screens/profile/ProfileScreen.tsx`

### 12b — Sessions: Hide Propose After Proposed
**Fix:** In the Schedule tab, check if a session already exists with `proposedBy === user.uid` and the other user's UID in `participants`. If yes, replace the "Propose" button with a grey "Proposed ✓" chip.
**Files:** `src/screens/sessions/SessionScheduleScreen.tsx`

### 12c — Upload: Fix `atob` Not Defined (Hermes)
**Fix:** Replace `atob(base64)` with a manual base64 decode using a lookup table — the only portable approach in Hermes. Alternatively, use `Buffer.from(base64, 'base64')` after installing the `buffer` polyfill via `expo install buffer`, but the manual decode is zero-dependency.
**Files:** `src/services/firebase/contentService.ts`

### 12d — Connection Button: "Request Sent" vs "Connected"
**Fix:** Split `isConnected` logic into two states: `requestSent` (pending) → show amber "Request Sent" badge; `isAccepted` (accepted) → show green "Connected" badge. `checkExistingRequest` currently returns a boolean; update it to return the `status` string so the UI can differentiate.
**Files:** `src/services/firebase/requestService.ts`, `src/screens/search/MatchDetailScreen.tsx`

### 12e — Chat: Fix Keyboard Covering Messages
**Fix:** On Android, `KeyboardAvoidingView behavior="height"` can still fail. The robust solution is to use `KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}` AND set the `FlatList` to have `automaticallyAdjustKeyboardInsets` (RN 0.72+) or wrap the input in the `KeyboardAvoidingView` with a proper offset.
**Files:** `src/screens/messages/ChatScreen.tsx`

### 12f — Block Connect if No Offered Skills
**Fix:** In `MatchDetailScreen`, before opening the request modal, check `authUser.offeredSkills?.length > 0`. If not, show a Toast and optionally navigate to Edit Profile.
**Files:** `src/screens/search/MatchDetailScreen.tsx`

### 12g — Connection Request Card Redesign
**Fix:** In `ConnectionRequestsScreen` (or wherever requests are displayed), redesign each card to match the prototype: avatar + name + timestamp, quoted message, pill tags "Offers: X" (green) and "Wants: Y" (purple), and three action buttons: Accept (green), Decline (red), View Profile (outline).
**Files:** Identify and update the connection requests screen.

---

### Phase 12 Execution Order

| Step | Task | Files | Status |
|------|------|-------|--------|
| 12a | Remove Weekly Availability from ProfileScreen | `ProfileScreen.tsx` | ✅ Done |
| 12b | Hide Propose button after session proposed | `SessionScheduleScreen.tsx` | ✅ Done |
| 12c | Fix `atob` not defined in Hermes | `contentService.ts` | ✅ Done |
| 12d | "Request Sent" vs "Connected" button state | `requestService.ts`, `MatchDetailScreen.tsx` | ✅ Done |
| 12e | Fix keyboard covering chat messages | `ChatScreen.tsx` | ✅ Done |
| 12f | Block Connect if user has no offered skills | `MatchDetailScreen.tsx` | ✅ Done |
| 12g | Redesign connection request card per prototype | `ConnectionRequestsScreen.tsx` | ✅ Already matches prototype |

---

## 22. Phase 13 — Connection Modal Skill Pickers, Upload Fix & Report System Overhaul

### 13a — Connection Request Modal: Skill Selection Pickers
**Problem:** The modal sends `authUser.offeredSkills[0]` and `userDetail.offeredSkills[0]` blindly. User has no choice.
**Fix:**
- Add two selector rows inside the modal: "I Offer" (chips from `authUser.offeredSkills`) and "I Want to Learn" (chips from `userDetail.offeredSkills`).
- Guard: if `authUser.offeredSkills` is empty → close modal, show toast "Add a skill first", don't open modal.
- Guard: if `userDetail.offeredSkills` is empty → show info "This user has no skills listed yet".
- `sendRequest()` uses the user-selected skill values.
- The connection request card already shows Offers/Wants pills — data will now be accurate.
**Files:** `src/screens/search/MatchDetailScreen.tsx`

### 13b — Upload: Fix `readAsStringAsync` Import Error
**Problem:** `import * as FileSystem from 'expo-file-system'` may fail to resolve `readAsStringAsync` in some Expo SDK versions because the function is a named export, not a namespace member.
**Fix:** Switch to a named import: `import { readAsStringAsync } from 'expo-file-system'` and call it directly.
**Files:** `src/services/firebase/contentService.ts`

### 13c — Remove Report User from Drawer; Wire Flag on Each Profile
**Problem:** Report User appears as a menu item in the drawer — this is wrong UX. It should only be reachable from a user's profile via the flag icon.
**Fix:**
- Remove "Report User" from `menuItems` in `CustomDrawerContent.tsx`.
- Remove the Flag import from CustomDrawerContent.
- In `MatchDetailScreen.tsx`, wire the existing Flag `TouchableOpacity` to navigate to `ReportUser` with `{ userId: matchId }`.
- Keep `ReportUser` in `DrawerNavigator.tsx` (still needed as a navigation target).
**Files:** `src/navigation/CustomDrawerContent.tsx`, `src/screens/search/MatchDetailScreen.tsx`

### 13d — Report System: Notify Reported User + Auto-ban at 5 Reports
**Problem:** Currently `submitReport` only writes a Firestore doc. The reported user gets no notification and is never actioned.
**Fix in `reportService.ts`:**
1. After writing the report doc, count all reports for `reportedUserId`.
2. Create a notification for the reported user: `"You have been reported for [reason]"`.
3. If report count ≥ 5: mark user as `banned: true` in Firestore `/users/{uid}`, create a final `"banned"` notification, and call Firebase Auth `deleteUser` via the Admin SDK (client-side: just set `banned: true` — auth deletion requires a Cloud Function or admin token, so we'll handle the UX by signing them out on next load).
4. In `AuthContext`, after loading the user profile, check if `banned === true` → sign out immediately.
**Files:** `src/services/firebase/reportService.ts`, `src/contexts/AuthContext.tsx`

---

### Phase 13 Execution Order

| Step | Task | Files | Status |
|------|------|-------|--------|
| 13a | Connection modal skill pickers + guards | `MatchDetailScreen.tsx` | ✅ Done |
| 13b | Fix upload `readAsStringAsync` named import | `contentService.ts` | ✅ Done |
| 13c | Remove Report from drawer; wire Flag to ReportUser | `CustomDrawerContent.tsx`, `MatchDetailScreen.tsx` | ✅ Done |
| 13d | Report notification + auto-ban at 5 reports | `reportService.ts`, `AuthContext.tsx` | ✅ Done |

---

## 23. Phase 14 — Navigation Consistency, Upload Fix, Settings Revamp & FAQ Support

### 14a — Navigation: Consistent Back Button + Bottom Tab Bar Visibility
**Problem:** Drawer screens (Sessions, ConnectionRequests, ContentLibrary, UploadContent, RateUser, Settings, FAQ, ReportUser) are rendered inside the Drawer navigator, so the bottom tab bar disappears. There is also no reliable back button on some screens.

**Root cause:** Drawer screens sit *outside* the TabNavigator, so the tab bar is not rendered for them. The fix is to ensure the drawer-specific screens have a back arrow in their in-screen header, and the tab bar remains visible.

**Approach — Tab bar for drawer screens:**
React Navigation does not natively show a tab bar inside a drawer screen. The correct pattern is to render all feature screens *inside* the tab navigator (or a shared stack) so the tab bar is always visible. We will move all drawer-accessed screens (Sessions, ConnectionRequests, ContentLibrary, UploadContent, RateUser, Settings, FAQ, ReportUser) into a new `HomeStack` navigator nested inside the `Home` tab so the bottom tab bar persists. The drawer will navigate via `navigation.navigate('AppTabs', { screen: 'Home', params: { screen: 'Sessions' } })`.

**Back button:** Each non-root screen already has an `ArrowLeft` back button calling `navigation.goBack()`. We need to verify all screens have this. `ConnectionRequestsScreen` currently has no back button — add one.

**Files:** `src/navigation/TabNavigator.tsx`, `src/navigation/DrawerNavigator.tsx`, `src/navigation/CustomDrawerContent.tsx`, `src/screens/requests/ConnectionRequestsScreen.tsx`

---

### 14b — Upload Content: Complete Fix
**Problem:** `readAsStringAsync` from `expo-file-system` still fails with a "method readAsStringAsync needs to be imported" or similar error. The issue is that `expo-file-system` in certain SDK versions does not support the `encoding: 'base64'` option via the named export path reliably.

**Strategy — Bypass FileSystem entirely using fetch + arrayBuffer:**
Instead of reading with `expo-file-system`, use the native `fetch` API with `arrayBuffer()` — this works universally in Expo Go and bare React Native on both platforms:
```ts
const response = await fetch(data.localUri);
const buffer = await response.arrayBuffer();
const bytes = new Uint8Array(buffer);
```
This avoids all file-system reading entirely and has no dependency on `expo-file-system` permissions or method availability.

**Files:** `src/services/firebase/contentService.ts`

---

### 14c — Settings Screen: Functional Revamp
**Problem:** Every button and toggle in Settings has no real effect — theme toggle does nothing to the app, language picker is cosmetic, Change Password / Privacy Settings / Terms / Blocked Users all have empty `onPress`.

**What we'll implement (meaningful functionality):**
| Setting | Real Behavior |
|---|---|
| **Notifications (all toggles)** | Persist to `AsyncStorage` — already toggle visually, now saved so they survive restarts |
| **Change Password** | Call Firebase `sendPasswordResetEmail(auth, user.email)` → show toast "Reset email sent" |
| **Privacy: Profile Visibility** | Save `profileVisibility: 'public' | 'connections-only'` to Firestore `/users/{uid}` |
| **Blocked Users** | Show a modal listing the user's `blockedUsers[]` array from Firestore with unblock buttons |
| **Terms of Service** | Use `Linking.openURL` to open a URL (or a styled modal with placeholder text) |
| **Privacy Policy** | Same as Terms |
| **Dark Mode** | Save preference to `AsyncStorage`; show toast (full dark-mode theming is out of scope — just persist the preference) |
| **Delete Account** | Call Firebase `deleteUser(currentUser)` + delete Firestore `/users/{uid}` + `signOut()` |

**Skip:** Language switching (requires i18n library — out of scope), Font Size (no global font context — keep as cosmetic).

**Files:** `src/screens/settings/SettingsScreen.tsx`, `src/services/firebase/authService.ts`

---

### 14d — FAQ: Wire "Contact Support" to Phone Call
**Problem:** The "Contact Support" button has an empty `onPress={() => {}}`.

**Fix:** Use `Linking.openURL('tel:+923334968534')` to trigger the native phone dialer.

**Files:** `src/screens/help/FAQScreen.tsx`

---

### Phase 14 Execution Order

| Step | Task | Files | Status |
|------|------|-------|--------|
| 14a | Move feature screens into HomeStack so tab bar always shows; add back buttons | `TabNavigator.tsx`, `DrawerNavigator.tsx`, `CustomDrawerContent.tsx`, `ConnectionRequestsScreen.tsx` | ✅ Done |
| 14b | Fix upload via fetch+arrayBuffer instead of readAsStringAsync | `contentService.ts` | ✅ Done |
| 14c | Revamp Settings: Change Password, Delete Account, Profile Visibility, Blocked Users, Terms/Privacy links | `SettingsScreen.tsx` | ✅ Done |
| 14d | Wire Contact Support to phone dialer | `FAQScreen.tsx` | ✅ Done |



