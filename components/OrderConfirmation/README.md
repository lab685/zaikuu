# Order Confirmation Components

This folder contains modular components for the order confirmation functionality, making the order confirmation screen more maintainable and reusable.

## Components

### OrderSuccessIcon

Success icon component for order confirmation.

- **Features**: Green checkmark icon with background

### OrderSuccessMessage

Success message component with confirmation text.

- **Features**: Success title and description message

### OrderDetailsCard

Order details card component displaying order information.

- **Props**: `orderIds`, `orderTotal`
- **Features**: Order ID display, total amount, payment method, estimated time

### OrderIdDisplay

Order ID display component with expand/collapse and copy functionality.

- **Props**: `orderIds`
- **Features**: Expandable order IDs, copy functionality, multiple order support

### OrderStepsCard

Order steps card component showing the order process.

- **Features**: Step-by-step order process visualization

### OrderConfirmationActions

Action buttons component for post-order actions.

- **Props**: `orderIds`
- **Features**: Track order, view all orders, continue shopping buttons

## Usage

```tsx
import {
  OrderSuccessIcon,
  OrderSuccessMessage,
  OrderDetailsCard,
  OrderStepsCard,
  OrderConfirmationActions,
} from "@/components/OrderConfirmation";
```

## Benefits

1. **Modularity**: Each component handles a specific confirmation functionality
2. **Reusability**: Components can be reused in other confirmation flows
3. **Maintainability**: Easier to update and debug individual sections
4. **Testing**: Each component can be tested independently
5. **User Experience**: Clear visual hierarchy and action flow
6. **Flexibility**: Support for single and multiple order IDs
