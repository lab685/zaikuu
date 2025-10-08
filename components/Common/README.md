# Common Components

This folder contains general-purpose, reusable components that can be used across different screens and features. These components follow the principle of maximum reusability with minimal code duplication.

## Components

### SelectableItem

A general-purpose selectable item component that can be used for addresses, payment methods, settings options, etc.

- **Props**: `isSelected`, `onSelect`, `title`, `subtitle?`, `badge?`, `icon?`, `iconColor?`, `children?`, `className?`
- **Features**: Selection indicator, optional icon, badge support, flexible content
- **Use Cases**: Address selection, payment methods, settings options, any selectable list item

### ScreenHeader

A reusable header component for screens with optional back navigation and right elements.

- **Props**: `title`, `showBackButton?`, `rightElement?`, `onBackPress?`, `className?`
- **Features**: Back navigation, customizable right element, consistent styling
- **Use Cases**: All screen headers, modal headers, navigation headers

### ActionButton

A versatile button component with multiple variants, sizes, and states.

- **Props**: `onPress`, `title`, `loading?`, `disabled?`, `variant?`, `size?`, `className?`
- **Variants**: `primary`, `secondary`, `outline`, `danger`
- **Sizes**: `small`, `medium`, `large`
- **Features**: Loading state, disabled state, consistent styling
- **Use Cases**: Form submissions, CTAs, navigation buttons, any action buttons

### SuccessState

A reusable success state component for confirmation screens and success messages.

- **Props**: `title`, `message`, `icon?`, `iconColor?`, `children?`
- **Features**: Success icon, customizable message, flexible content area
- **Use Cases**: Order confirmation, success messages, completion states

## Usage

```tsx
import {
  SelectableItem,
  ScreenHeader,
  ActionButton,
  SuccessState
} from "@/components/Common";

// Example: Address selection
<SelectableItem
  isSelected={selectedId === item.id}
  onSelect={() => setSelectedId(item.id)}
  title={item.name}
  subtitle={item.address}
  badge={item.isDefault ? "Default" : undefined}
/>

// Example: Screen header
<ScreenHeader
  title="Settings"
  rightElement={<ActionButton title="Save" onPress={handleSave} />}
/>

// Example: Success state
<SuccessState
  title="Success!"
  message="Your action was completed successfully."
>
  <ActionButton title="Continue" onPress={handleContinue} />
</SuccessState>
```

## Design Philosophy

- **Maximum Reusability**: Components are designed to be used across multiple screens and contexts
- **Flexible Props**: Support for optional props to handle different use cases
- **Consistent Styling**: Unified design system across all components
- **Minimal Code Duplication**: Avoid creating similar components for slightly different use cases
- **Composable**: Components can be combined to create more complex UI patterns
