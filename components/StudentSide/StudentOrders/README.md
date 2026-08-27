# Student Orders Components

This folder contains all the components related to the student orders screen, providing a clean and modular architecture.

## Components

### `OrdersHeader.tsx`

- Displays the main header for the orders screen
- Shows title and subtitle

### `OrdersTabSelector.tsx`

- Tab selector component for switching between "Active" and "History" orders
- Shows count for each tab
- Handles tab switching logic

### `OrderCard.tsx`

- Individual order card component
- Displays order details, items, status, and actions
- Handles order tracking and reordering
- Responsive design with proper styling

### `OrdersList.tsx`

- FlatList wrapper for displaying orders
- Handles refresh control and performance optimizations
- Shows empty state when no orders are available
- Includes pull-to-refresh functionality

### `OrdersLoadingState.tsx`

- Loading state component with skeleton screens
- Shows while orders are being fetched

### `OrdersErrorState.tsx`

- Error state component
- Displays error message and retry button

### `OrdersSignInPrompt.tsx`

- Sign-in prompt for unauthenticated users
- Redirects to login screen

## Helper Functions

The helper functions are located in `helpers/orderHelpers.ts`:

- `getStatusColor()` - Returns color for order status
- `getOrderStatusLabel()` - Returns display text for order status
- `filterOrders()` - Filters orders into active and history categories
- `formatTime()` - Formats time for display
- `getShortOrderId()` - Returns shortened order ID

## Usage

```tsx
import {
  OrdersHeader,
  OrdersTabSelector,
  OrdersList,
  // ... other components
} from "@/components/StudentOrders";

// Use components in your screen
<OrdersHeader />
<OrdersTabSelector
  activeTab={activeTab}
  onTabChange={setActiveTab}
  activeCount={activeOrders.length}
  historyCount={historyOrders.length}
/>
<OrdersList
  orders={orders}
  activeTab={activeTab}
  // ... other props
/>
```

## Benefits

1. **Modularity**: Each component has a single responsibility
2. **Reusability**: Components can be reused in other parts of the app
3. **Maintainability**: Easier to maintain and update individual components
4. **Testing**: Each component can be tested independently
5. **Performance**: Better performance with optimized components
6. **Readability**: Clean and readable code structure
