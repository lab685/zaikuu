# Design Document

## Overview

This design document outlines the comprehensive improvements to the ZaiKuu mobile application, transforming it from a basic student-vendor marketplace into a fully-featured, role-based platform. The design focuses on creating distinct user experiences for students and vendors while maintaining consistent theming, performance optimization, and robust API architecture.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    A[Mobile App - React Native/Expo] --> B[Authentication Layer]
    B --> C{User Role}
    C -->|Student| D[Student Interface]
    C -->|Vendor| E[Vendor Interface]

    D --> F[Student Features]
    E --> G[Vendor Features]

    F --> H[API Layer]
    G --> H
    H --> I[Supabase Backend]

    subgraph "Student Features"
        F1[Home/Browse]
        F2[Explore Vendors]
        F3[Order Management]
        F4[Profile & Settings]
        F5[Chat System]
    end

    subgraph "Vendor Features"
        G1[Dashboard]
        G2[Menu Management]
        G3[Order Processing]
        G4[Analytics & Earnings]
        G5[Store Management]
    end
```

### Technology Stack

- **Frontend**: React Native with Expo Router
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **State Management**: React Query + Context API
- **Authentication**: Supabase Auth with Google OAuth
- **Backend**: Supabase (PostgreSQL + Real-time subscriptions)
- **Navigation**: Expo Router with role-based routing
- **UI Components**: Custom themed components with consistent design system

## Components and Interfaces

### 1. Authentication System

#### Google OAuth Integration

- **Implementation**: Expo AuthSession with Supabase Auth
- **Flow**: Google Sign-In → Role Selection → Profile Setup → Role-based Redirect
- **Security**: JWT tokens with automatic refresh, secure storage

#### Role-Based Authentication

```typescript
interface AuthUser {
  id: string;
  email: string;
  user_type: "student" | "vendor";
  profile: UserProfile;
  session: SupabaseSession;
}

interface UserProfile {
  first_name: string;
  last_name: string;
  phone_no?: string;
  college_domain: string;
  profile_image?: string;
  is_email_verified: boolean;
}
```

### 2. API Architecture

#### Folder Structure

```
api/
├── auth/
│   ├── interfaces.ts
│   └── client.ts
├── users/
│   ├── interfaces.ts
│   └── client.ts
├── stores/
│   ├── interfaces.ts
│   └── client.ts
├── products/
│   ├── interfaces.ts
│   └── client.ts
├── orders/
│   ├── interfaces.ts
│   └── client.ts
└── chat/
    ├── interfaces.ts
    └── client.ts

hooks/
├── useAuth.ts
├── useUsers.ts
├── useStores.ts
├── useProducts.ts
├── useOrders.ts
└── useChat.ts
```

#### API Client Pattern

```typescript
// Example: api/users/client.ts
export class UsersClient {
  async getProfile(userId: string): Promise<UserProfile> {}
  async updateProfile(data: UpdateProfileRequest): Promise<UserProfile> {}
  async uploadProfileImage(file: File): Promise<string> {}
}

// Example: hooks/useUsers.ts
export function useUserProfile(userId: string) {
  return useQuery({
    queryKey: ["user", userId],
    queryFn: () => usersClient.getProfile(userId),
  });
}
```

### 3. Role-Based Navigation

#### Student Navigation Structure

```
Student App
├── (tabs)/
│   ├── index.tsx (Home - Browse Products)
│   ├── explore.tsx (Discover Vendors)
│   ├── orders.tsx (Order History & Tracking)
│   └── profile.tsx (Profile & Settings)
├── product/[id].tsx
├── vendor/[id].tsx
├── chat/[orderId].tsx
└── settings/
    ├── about.tsx
    └── support.tsx
```

#### Vendor Navigation Structure

```
Vendor App
├── (vendor-tabs)/
│   ├── dashboard.tsx (Real-time Orders & Analytics)
│   ├── menu.tsx (Product Management)
│   ├── orders.tsx (Order Processing)
│   └── profile.tsx (Store Management)
├── order/[id].tsx
├── chat/[orderId].tsx
└── analytics/
    ├── earnings.tsx
    └── reports.tsx
```

### 4. UI/UX Design System

#### Theme Architecture

```typescript
interface ThemeColors {
  // Base colors
  primary: string;
  secondary: string;
  accent: string;

  // Semantic colors
  background: string;
  surface: string;
  text: string;
  textSecondary: string;

  // Status colors
  success: string;
  warning: string;
  error: string;
  info: string;

  // Interactive colors
  tint: string;
  border: string;
  disabled: string;
}
```

#### Component Design Principles

- **Consistency**: Unified spacing, typography, and color usage
- **Accessibility**: Proper contrast ratios, touch targets, screen reader support
- **Performance**: Minimal animations, optimized rendering
- **Responsiveness**: Adaptive layouts for different screen sizes

## Data Models

### Enhanced User Model

```typescript
interface User {
  id: string;
  user_type: "student" | "vendor";
  first_name: string;
  last_name: string;
  email: string;
  phone_no?: string;
  college_domain: string;
  profile_image?: string;
  is_email_verified: boolean;
  google_id?: string; // For Google OAuth
  created_at: string;
  updated_at: string;
}
```

### Vendor Dashboard Data

```typescript
interface VendorDashboard {
  store: Store;
  todayStats: {
    orders: number;
    revenue: number;
    avgOrderValue: number;
  };
  recentOrders: Order[];
  popularProducts: Product[];
  earnings: {
    today: number;
    week: number;
    month: number;
  };
}
```

### Real-time Order System

```typescript
interface OrderUpdate {
  order_id: string;
  status: OrderStatus;
  timestamp: string;
  message?: string;
}

interface OrderNotification {
  type: "new_order" | "status_update" | "message";
  order: Order;
  sound: boolean;
  priority: "high" | "medium" | "low";
}
```

### Chat System

```typescript
interface ChatMessage {
  id: string;
  order_id: string;
  sender_id: string;
  sender_type: "student" | "vendor";
  message: string;
  message_type: "text" | "image" | "system";
  created_at: string;
  read_at?: string;
}

interface ChatRoom {
  id: string;
  order_id: string;
  student_id: string;
  vendor_id: string;
  last_message?: ChatMessage;
  unread_count: number;
  is_active: boolean;
}
```

## Error Handling

### API Error Management

```typescript
interface APIError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
}

class ErrorHandler {
  static handle(error: APIError): void {
    // Log error
    // Show user-friendly message
    // Track for analytics
  }
}
```

### Offline Support

- **Strategy**: Cache critical data using React Query
- **Sync**: Queue actions when offline, sync when online
- **UI**: Clear offline indicators and cached data states

### Validation

- **Client-side**: Zod schemas for form validation
- **Server-side**: Supabase RLS policies and database constraints
- **Real-time**: Live validation feedback for better UX

## Testing Strategy

### Unit Testing

- **Components**: React Native Testing Library
- **Hooks**: Custom hook testing utilities
- **API Clients**: Mock Supabase responses
- **Utilities**: Jest for pure functions

### Integration Testing

- **Authentication Flow**: End-to-end auth testing
- **API Integration**: Test with Supabase test environment
- **Navigation**: Test role-based routing

### Performance Testing

- **Rendering**: React DevTools Profiler
- **Memory**: Monitor memory leaks in long-running sessions
- **Network**: Test with slow connections and offline scenarios

## Implementation Phases

### Phase 1: Foundation & Authentication

1. Google OAuth integration with Supabase
2. Role selection and profile setup
3. Enhanced authentication context
4. Basic role-based navigation

### Phase 2: API Architecture & Data Layer

1. Structured API clients and interfaces
2. React Query integration
3. Custom hooks for data management
4. Error handling and offline support

### Phase 3: Student Interface Improvements

1. Remove animations and improve performance
2. Enhanced light theme colors and contrast
3. Complete explore tab functionality
4. Improved profile and settings screens

### Phase 4: Vendor Interface Development

1. Real-time dashboard with order notifications
2. Menu management system
3. Order processing workflow
4. Analytics and earnings tracking

### Phase 5: Communication & Advanced Features

1. In-app chat system
2. Real-time notifications
3. Advanced search and filtering
4. Performance optimizations

### Phase 6: Polish & Launch Preparation

1. Comprehensive testing
2. Performance optimization
3. Accessibility improvements
4. Documentation and deployment

## Security Considerations

### Authentication Security

- **OAuth**: Secure Google OAuth implementation
- **Session Management**: Automatic token refresh and secure storage
- **Role Verification**: Server-side role validation for all operations

### Data Protection

- **RLS Policies**: Comprehensive Row Level Security in Supabase
- **Input Validation**: Client and server-side validation
- **File Uploads**: Secure image upload with size and type restrictions

### API Security

- **Rate Limiting**: Prevent API abuse
- **CORS**: Proper cross-origin resource sharing configuration
- **Encryption**: All data transmission over HTTPS

## Performance Optimization

### React Native Optimizations

- **Lazy Loading**: Code splitting for different user roles
- **Image Optimization**: Expo Image with caching and optimization
- **List Performance**: FlatList optimization for large datasets
- **Memory Management**: Proper cleanup of subscriptions and timers

### Network Optimization

- **Caching**: Aggressive caching with React Query
- **Pagination**: Implement pagination for large data sets
- **Real-time**: Efficient Supabase real-time subscriptions
- **Offline**: Smart offline caching and sync strategies

### Bundle Optimization

- **Tree Shaking**: Remove unused code
- **Asset Optimization**: Compress images and fonts
- **Code Splitting**: Separate vendor and student bundles where possible
