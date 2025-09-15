# Order Interface Fix

## Problem

The error `Property 'store_image' does not exist on type '{ id: string; first_name: string; last_name: string; email: string; phone_no?: string | undefined; }'` occurred because:

- The code was trying to access `order.seller.store_image`
- But `seller` in `OrderWithDetails` is a User object, not a Store object
- User objects don't have `store_image` or `store_name` properties

## Root Cause

The `OrderWithDetails` interface structure was:

```typescript
seller?: {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_no?: string;
}; // This is a User, not a Store
```

## Solution Applied

### 1. Updated OrderWithDetails Interface

**File**: `api/orders/interfaces.ts`

Enhanced the `store` property to include additional store information:

```typescript
store?: {
  id: string;
  name: string;
  address: string;
  phone_no?: string;
  store_image?: string;    // Added
  category?: string;       // Added
  rating?: number;         // Added
};
```

### 2. Fixed Orders Screen Code

**File**: `app/(tabs)/orders.tsx`

**Before** (Incorrect):

```typescript
{order.seller?.store_image && (
  <OptimizedImage source={{ uri: order.seller.store_image }} />
)}
<ThemedText>
  {order.seller?.store_name || "Store"}
</ThemedText>
```

**After** (Correct):

```typescript
{order.store?.store_image && (
  <OptimizedImage source={{ uri: order.store.store_image }} />
)}
<ThemedText>
  {order.store?.name || "Store"}
</ThemedText>
```

## Key Changes

1. **Correct Property Access**: Changed from `order.seller.store_image` to `order.store.store_image`
2. **Correct Store Name**: Changed from `order.seller.store_name` to `order.store.name`
3. **Enhanced Interface**: Added optional store properties for better data representation
4. **Type Safety**: Now properly typed and won't cause TypeScript errors

## Data Structure Clarification

```typescript
OrderWithDetails {
  // Order basic info
  id: string;
  total_amount: number;
  order_status: OrderStatus;

  // Related entities
  buyer?: User;           // Customer who placed the order
  seller?: User;          // Vendor/owner of the store
  store?: Store;          // Store information (name, image, etc.)
  items?: OrderItem[];    // Products in the order
}
```

## Result

✅ **TypeScript errors resolved**  
✅ **Correct data access patterns**  
✅ **Enhanced interface with store details**  
✅ **Proper separation of User vs Store data**  
✅ **Future-proof structure for additional store properties**

The orders screen now correctly displays store information and images when available, without TypeScript errors.
