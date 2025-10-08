# Checkout Components

This folder contains focused, reusable components for the checkout functionality. Components are consolidated to avoid over-modularization while maintaining reusability.

## Components

### DeliveryAddressSection

Section component for selecting delivery addresses using the general `SelectableItem` component.

- **Props**: `addresses`, `selectedAddressId`, `onSelectAddress`, `onAddNew`
- **Features**: Address list with selection, default badges, add new address option

### PaymentMethodSection

Section component for selecting payment methods using the general `SelectableItem` component.

- **Props**: `paymentMethods`, `selectedPayment`, `onSelectPayment`
- **Features**: Payment method list with icons, selection functionality

### SpecialInstructionsSection

Section component for entering special instructions.

- **Props**: `value`, `onChangeText`
- **Features**: Multiline text input for custom instructions

### CheckoutOrderSummary

Order summary component with pricing breakdown.

- **Props**: `orderTotal`
- **Features**: Items total, delivery fee, tax calculation, total amount

### PlaceOrderButton

Place order button using the general `ActionButton` component.

- **Props**: `onPress`, `loading`, `orderTotal`
- **Features**: Loading state, disabled state, order total display

## Usage

```tsx
import {
  DeliveryAddressSection,
  PaymentMethodSection,
  SpecialInstructionsSection,
  CheckoutOrderSummary,
  PlaceOrderButton,
} from "@/components/Checkout";

// Use general components for headers and buttons
import { ScreenHeader, ActionButton } from "@/components/Common";
```

## Design Philosophy

- **Consolidated Components**: Merged similar components (AddressItem, PaymentMethodItem) into a general `SelectableItem`
- **Reusable Patterns**: Uses general components like `ScreenHeader`, `ActionButton`, and `SelectableItem`
- **Focused Responsibility**: Each component handles a specific section of checkout flow
- **Reduced File Count**: Fewer files with more meaningful, reusable components
