# Checkout Components

This folder contains modular components for the checkout functionality, making the checkout screen more maintainable and reusable.

## Components

### CheckoutHeader

Header component with back navigation for the checkout screen.

- **Features**: Back navigation, checkout title

### DeliveryAddressSection

Section component for selecting delivery addresses.

- **Props**: `addresses`, `selectedAddressId`, `onSelectAddress`, `onAddNew`
- **Features**: Address list, selection functionality, add new address option

### AddressItem

Individual address item component with selection functionality.

- **Props**: `address`, `isSelected`, `onSelect`
- **Features**: Address display, default badge, selection indicator

### PaymentMethodSection

Section component for selecting payment methods.

- **Props**: `paymentMethods`, `selectedPayment`, `onSelectPayment`
- **Features**: Payment method list, selection functionality

### PaymentMethodItem

Individual payment method item component.

- **Props**: `method`, `isSelected`, `onSelect`
- **Features**: Payment method display with icon, selection indicator

### SpecialInstructionsSection

Section component for entering special instructions.

- **Props**: `value`, `onChangeText`
- **Features**: Multiline text input for custom instructions

### CheckoutOrderSummary

Order summary component with pricing breakdown.

- **Props**: `orderTotal`
- **Features**: Items total, delivery fee, tax calculation, total amount

### PlaceOrderButton

Place order button component with loading state.

- **Props**: `onPress`, `loading`, `orderTotal`
- **Features**: Loading state, disabled state, order total display

## Usage

```tsx
import {
  CheckoutHeader,
  DeliveryAddressSection,
  PaymentMethodSection,
  SpecialInstructionsSection,
  CheckoutOrderSummary,
  PlaceOrderButton,
} from "@/components/Checkout";
```

## Benefits

1. **Modularity**: Each component handles a specific checkout functionality
2. **Reusability**: Components can be reused in other checkout flows
3. **Maintainability**: Easier to update and debug individual sections
4. **Testing**: Each component can be tested independently
5. **Consistency**: Uniform styling and behavior across checkout flow
