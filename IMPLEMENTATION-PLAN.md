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

### Phase 7 — Firebase Integration (Next Up)
- [ ] Configure Firebase app initialization (`src/services/firebase/index.ts`)
- [ ] Replace `AuthContext` stub with Firebase Authentication
- [ ] Implement Firestore services for Users and Skills
- [ ] Implement real-time `onSnapshot` listeners for Messages, Sessions, and Notifications
- [ ] Implement Firebase Storage uploads for profile avatars and content library
- [ ] Remove all mock data dependencies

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
