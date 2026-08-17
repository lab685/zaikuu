# Auth Components

This folder contains focused, reusable components for authentication screens. Components are consolidated to avoid over-modularization while maintaining reusability.

## Components

### AuthBackground

Gradient background wrapper for auth screens.

- **Props**: `children`
- **Features**: Responsive gradient background, theme support

### AuthHeader

Header component with app icon, title, and subtitle.

- **Props**: `title`, `subtitle`, `showBackButton`
- **Features**: Back navigation, app branding, responsive layout

### LoginForm

Form wrapper with consistent styling and scroll behavior.

- **Props**: `children`
- **Features**: Keyboard-aware scrolling, consistent padding

### SocialLoginButton

Social authentication button (Google, Apple, Facebook).

- **Props**: `onPress`, `isLoading`, `provider`, `title`
- **Features**: Multiple providers, branded styling, loading state

### AuthDivider

Visual separator with text (e.g., "OR").

- **Props**: `text`
- **Features**: Themed styling, customizable text

### ForgotPasswordLink

Forgot password navigation link.

- **Features**: Consistent styling, navigation handling

### AuthFooter

Footer with text and action link (e.g., "Don't have an account? Sign Up").

- **Props**: `text`, `linkText`, `onLinkPress`
- **Features**: Flexible text, action handling

## Usage

```tsx
import {
  AuthBackground,
  AuthHeader,
  LoginForm,
  SocialLoginButton,
  AuthDivider,
  ForgotPasswordLink,
  AuthFooter,
} from "@/components/Auth";

// Use general components for inputs and buttons
import { FormInput, ActionButton, CheckboxField } from "@/components/Common";
```

## Design Philosophy

- **Consolidated Components**: Merged specific input components into general `FormInput`
- **Reusable Patterns**: Uses general components like `ActionButton` and `FormInput`
- **Focused Responsibility**: Each component handles a specific auth section
- **Reduced File Count**: Fewer files with more meaningful, reusable components

## Key Features

### Enhanced Form Input (via FormInput)

- **Password visibility toggle**: Built-in show/hide functionality
- **Auto-complete support**: Email, password, and other field types
- **Visual error states**: Red borders and inline error messages
- **Consistent styling**: Unified appearance across all inputs

### Flexible Authentication Flow

- **Multiple providers**: Google, Apple, Facebook support
- **Terms acceptance**: Checkbox component for terms and conditions
- **Loading states**: Consistent loading indicators throughout
- **Error handling**: Descriptive error messages and recovery

### Accessibility & UX

- **Touch targets**: All interactive elements meet accessibility guidelines
- **Keyboard navigation**: Full keyboard support
- **Screen reader support**: Proper semantic labeling
- **Theme compatibility**: Dark/light mode support

## Password Reset & Recovery Setup

For instructions on configuring Supabase email templates for 6-digit OTP password reset, see [PASSWORD_RESET_OTP_SETUP.md](file:///c:/Users/ASUS/Desktop/Coding/zaikuu/docs/PASSWORD_RESET_OTP_SETUP.md).

