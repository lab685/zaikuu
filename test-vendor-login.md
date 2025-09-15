# Vendor Login Test

## Test Credentials

### Vendor Account

- **Email**: `vendor@example.com`
- **Password**: `vendor123`
- **Expected Result**: Should redirect to vendor dashboard with vendor tabs

### Student Account (for comparison)

- **Email**: `john@example.com`
- **Password**: `password123`
- **Expected Result**: Should redirect to student tabs

## Testing Steps

1. Open the app
2. Navigate to login screen
3. Enter vendor credentials:
   - Email: vendor@example.com
   - Password: vendor123
4. Tap "Sign In"
5. Verify that you are redirected to the vendor interface with:
   - Dashboard tab (with analytics icon)
   - Menu tab (with restaurant icon)
   - Orders tab (with list icon)
   - Profile tab (with storefront icon)

## Expected Vendor Interface Features

- **Dashboard**: Real-time order management and analytics
- **Menu**: Product and menu management
- **Orders**: Order processing and history
- **Profile**: Store management and settings

## Verification Points

1. ✅ Login with vendor credentials succeeds
2. ✅ User is redirected to vendor interface (not student interface)
3. ✅ Vendor tabs are displayed with appropriate icons
4. ✅ Navigation guard prevents access to student-only screens
5. ✅ Role-based routing works correctly

## Business Information

The vendor account includes:

- **Business Name**: Raj's Food Corner
- **License Number**: VL2024001
- **User Type**: VENDOR

This information should be displayed in the vendor profile/dashboard.
