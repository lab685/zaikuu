# Role-Based Navigation System Implementation

## Overview

This document outlines the implementation of the role-based navigation system for the ZaiKuu app, which provides different interfaces for students and vendors based on their user roles.

## Implementation Details

### 1. Navigation Guard Component (`components/NavigationGuard.tsx`)

A reusable component that handles authentication and role-based access control:

- **Authentication Check**: Redirects unauthenticated users to login
- **Role Validation**: Ensures users only access screens appropriate for their role
- **Loading States**: Shows loading spinner during authentication checks
- **Flexible Configuration**: Supports different redirect paths and role requirements

### 2. Role-Based Router (`components/RoleBasedRouter.tsx`)

A central router component that directs users to the appropriate interface:

- **Student Users**: Redirected to `/(tabs)` (student interface)
- **Vendor Users**: Redirected to `/(vendor-tabs)/dashboard` (vendor interface)
- **Unauthenticated Users**: Redirected to `/auth/login`

### 3. Student Navigation Structure

**Path**: `app/(tabs)/`
**Allowed Role**: `UserType.STUDENT`

Tabs:

- **Home** (`index.tsx`): Product browsing and discovery
- **Explore** (`explore.tsx`): Vendor discovery and search
- **Orders** (`orders.tsx`): Order history and tracking
- **Profile** (`profile.tsx`): Profile management and settings

### 4. Vendor Navigation Structure

**Path**: `app/(vendor-tabs)/`
**Allowed Role**: `UserType.VENDOR`

Tabs:

- **Dashboard** (`dashboard.tsx`): Real-time order management and analytics
- **Menu** (`menu.tsx`): Product and menu management
- **Orders** (`orders.tsx`): Order processing and history
- **Profile** (`profile.tsx`): Store management and settings

### 5. Authentication Layout Protection

**Path**: `app/auth/_layout.tsx`

- Protected with `NavigationGuard` set to `requireAuth={false}`
- Prevents authenticated users from accessing auth screens
- Automatically redirects authenticated users to their appropriate interface

### 6. Higher-Order Component (HOC)

**Function**: `withRoleGuard`

Provides a convenient way to wrap individual components with role-based protection:

```typescript
const ProtectedComponent = withRoleGuard(MyComponent, {
  requireAuth: true,
  allowedRoles: [UserType.VENDOR],
  redirectTo: "/custom-redirect",
});
```

## Route Structure

```
app/
├── index.tsx                    # Role-based router entry point
├── (tabs)/                      # Student interface
│   ├── _layout.tsx             # Student tab layout (protected)
│   ├── index.tsx               # Student home
│   ├── explore.tsx             # Vendor discovery
│   ├── orders.tsx              # Student orders
│   └── profile.tsx             # Student profile
├── (vendor-tabs)/              # Vendor interface
│   ├── _layout.tsx             # Vendor tab layout (protected)
│   ├── dashboard.tsx           # Vendor dashboard
│   ├── menu.tsx                # Menu management
│   ├── orders.tsx              # Vendor orders
│   └── profile.tsx             # Store management
├── auth/                       # Authentication screens
│   ├── _layout.tsx             # Auth layout (prevents authenticated access)
│   ├── login.tsx
│   ├── register.tsx
│   ├── role-selection.tsx
│   └── ...
└── vendor.tsx                  # Vendor redirect helper
```

## Security Features

### 1. Route Protection

- All tab layouts are protected with `NavigationGuard`
- Users can only access screens appropriate for their role
- Automatic redirection for unauthorized access attempts

### 2. Authentication Validation

- Real-time authentication state monitoring
- Automatic logout handling
- Session validation on route changes

### 3. Role Validation

- Server-side role verification through Supabase
- Client-side role checking for immediate feedback
- Consistent role enforcement across all screens

## Testing Components

### 1. RoleBasedNavigationTest

Displays current user authentication status and role information for debugging.

### 2. RoleSwitcherTest

Provides a test interface for simulating role switches and logout functionality.

## Requirements Compliance

### ✅ Requirement 4.1: Conditional Navigation

- Implemented `NavigationGuard` component for conditional access
- Role-based tab layouts for different user types
- Automatic redirection based on user role

### ✅ Requirement 4.2: Separate Tab Layouts

- Created `(tabs)` layout for students
- Created `(vendor-tabs)` layout for vendors
- Different tab icons and navigation structure for each role

### ✅ Requirement 4.3: Route Protection

- All protected routes wrapped with `NavigationGuard`
- Authentication checks on every navigation
- Unauthorized access prevention

### ✅ Requirement 4.4: Navigation Guards

- Implemented comprehensive navigation guards
- Authentication-based redirection
- Role-based access control with automatic routing

## Usage Examples

### Protecting a Screen

```typescript
import { NavigationGuard } from "@/components/NavigationGuard";
import { UserType } from "@/models/common";

export default function VendorOnlyScreen() {
  return (
    <NavigationGuard requireAuth={true} allowedRoles={[UserType.VENDOR]}>
      {/* Screen content */}
    </NavigationGuard>
  );
}
```

### Using the HOC

```typescript
import { withRoleGuard } from "@/components/NavigationGuard";
import { UserType } from "@/models/common";

const MyComponent = () => <div>Protected Content</div>;

export default withRoleGuard(MyComponent, {
  requireAuth: true,
  allowedRoles: [UserType.STUDENT]
});
```

## Future Enhancements

1. **Deep Linking**: Handle role-based deep links
2. **Permission Levels**: Implement granular permissions within roles
3. **Admin Interface**: Add admin role and corresponding navigation
4. **Dynamic Routing**: Support for dynamic role-based route generation
5. **Offline Support**: Handle navigation when offline

## Testing

The implementation includes test components that can be used to verify:

- Authentication state
- Role-based redirection
- Navigation guard functionality
- Route protection

To test the implementation:

1. Login with different user roles
2. Verify appropriate interface is displayed
3. Test navigation between protected routes
4. Verify unauthorized access is prevented
