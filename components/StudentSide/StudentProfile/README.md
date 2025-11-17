# Student Profile Components

This folder contains all the components related to the student profile screen, providing a clean and modular architecture.

## Components

### `ProfileHeader.tsx`

- Displays the main header for the profile screen
- Includes theme toggle button
- Shows title and subtitle

### `UserStatusCard.tsx`

- Main user status card component
- Shows user information when authenticated (profile image, name, email, phone, account type)
- Displays user statistics (orders, spent, favorites)
- Shows sign-in prompt for unauthenticated users
- Handles logout functionality

### `MenuOptionItem.tsx`

- Individual menu option component
- Displays icon, title, subtitle, and chevron
- Shows "Login Required" indicator for auth-required options
- Handles option selection

### `MenuOptionsList.tsx`

- Container for all menu options
- Uses helper function to get menu options based on authentication state
- Renders list of MenuOptionItem components

### `AppInfo.tsx`

- App information footer component
- Shows app name, tagline, and version

## Helper Functions

The helper functions are located in `helpers/profileHelpers.ts`:

- `handleAuthAction()` - Shows login required toast and redirects to login
- `getMenuOptions()` - Returns menu options array based on authentication state
- `getUserInitials()` - Gets user initials for avatar display

## Menu Options

The profile screen includes the following menu options:

1. **Edit Profile** - Update personal information (auth required)
2. **Delivery Addresses** - Manage delivery locations (auth required)
3. **Order History** - View past orders (auth required)
4. **Favorites** - View favorite vendors and items (auth required)
5. **Notifications** - Manage notification preferences (auth required)
6. **Messages** - Chat with vendors and support (auth required)
7. **Settings** - Account settings and preferences (auth required)
8. **Help & Support** - Get help and contact support (public)
9. **About** - Learn more about the app (public)

## Usage

```tsx
import {
  ProfileHeader,
  UserStatusCard,
  MenuOptionsList,
  AppInfo,
} from "@/components/StudentSide/StudentProfile";

// Use components in your screen
<ProfileHeader />
<UserStatusCard
  isAuthenticated={isAuthenticated}
  user={user}
  userStats={userStats}
  onLogout={handleLogout}
/>
<MenuOptionsList isAuthenticated={isAuthenticated} />
<AppInfo />
```

## Benefits

1. **Modularity**: Each component has a single responsibility
2. **Reusability**: Components can be reused in other parts of the app
3. **Maintainability**: Easier to maintain and update individual components
4. **Testing**: Each component can be tested independently
5. **Type Safety**: Proper TypeScript interfaces for all props
6. **Readability**: Clean and readable code structure
7. **Flexibility**: Easy to add/remove menu options or modify behavior

## Authentication Handling

The components properly handle both authenticated and unauthenticated states:

- Show appropriate content based on authentication status
- Display login prompts for auth-required features
- Handle logout functionality
- Show user-specific information when available
