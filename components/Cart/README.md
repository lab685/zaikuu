# Cart Components

This folder contains modular components for the cart functionality, making the cart screen more maintainable and reusable.

## Components

### CartHeader

Header component with back navigation and clear all functionality.

- **Props**: `itemCount`, `onClearAll`
- **Features**: Back navigation, conditional clear all button

### CartItem

Individual cart item component with quantity controls and remove functionality.

- **Props**: `item`, `onUpdateQuantity`, `onRemoveItem`
- **Features**: Product image, quantity controls, availability status, remove button

### CartEmptyState

Empty state component shown when cart has no items.

- **Features**: Empty cart icon, message, and "Start Shopping" button

### CartSignInPrompt

Sign-in prompt component shown when user is not authenticated.

- **Features**: Cart icon, sign-in message, and login button

### CartOrderSummary

Order summary component with pricing breakdown and checkout button.

- **Props**: `availableItemsCount`, `subtotal`, `deliveryFee`, `tax`, `total`, `isLoading`, `onCheckout`
- **Features**: Price breakdown, checkout button with loading state

### CartLoadingState

Loading state component shown while fetching cart data.

- **Features**: Loading spinner with header layout

### CartUnavailableItemsNotice

Notice component for unavailable items in cart.

- **Props**: `unavailableItemsCount`
- **Features**: Conditional rendering, warning message

## Usage

```tsx
import {
  CartHeader,
  CartItem,
  CartEmptyState,
  CartSignInPrompt,
  CartOrderSummary,
  CartLoadingState,
  CartUnavailableItemsNotice,
} from "@/components/Cart";
```

## Benefits

1. **Modularity**: Each component handles a specific part of the cart functionality
2. **Reusability**: Components can be reused in other parts of the app
3. **Maintainability**: Easier to update and debug individual components
4. **Testing**: Each component can be tested independently
5. **Loading States**: Proper loading states for better UX
