# Supabase Password Reset (OTP Method) - Status & Setup Guide

## 1. Current Status

The application codebase is **fully configured and ready** for 6-digit OTP-based password recovery.

### Implemented Architecture:
- **API Client ([AuthClient.ts](file:///c:/Users/ASUS/Desktop/Coding/zaikuu/api/auth/AuthClient.ts))**:
  - `resetPassword({ email })`: Triggers Supabase recovery email.
  - `verifyOtp({ email, token, type: 'recovery' })`: Validates the 6-digit OTP token and establishes an authenticated recovery session.
  - `updatePassword({ new_password })`: Updates the user's password once the recovery session is active.
- **Data Models ([authModels.ts](file:///c:/Users/ASUS/Desktop/Coding/zaikuu/models/authModels.ts))**:
  - `VerifyOtpRequest`, `ResetPasswordRequest`, `UpdatePasswordRequest`.
- **Hooks ([useAuth.ts](file:///c:/Users/ASUS/Desktop/Coding/zaikuu/hooks/useAuth.ts))**:
  - `useResetPassword`, `useVerifyOtp`, `useUpdatePassword`.
- **UI Screens**:
  - **[forgetpassword.tsx](file:///c:/Users/ASUS/Desktop/Coding/zaikuu/app/auth/forgetpassword.tsx)**: User enters email, receives instant feedback, and navigates to the verification screen.
  - **[verifycode.tsx](file:///c:/Users/ASUS/Desktop/Coding/zaikuu/app/auth/verifycode.tsx)**: 2-Step interactive flow (6-digit OTP code entry with cooldown resend timer $\rightarrow$ New password creation $\rightarrow$ Automatic clean signout & redirect to login).

---

## 2. Why Supabase Is Currently Sending a Recovery Link

By default, new Supabase projects use a template with `{{ .ConfirmationURL }}` for the **Reset Password** email. When a user calls `supabase.auth.resetPasswordForEmail(email)`, Supabase generates a web link instead of displaying the raw OTP token.

---

## 3. What To Do In Future To Enable OTP (Supabase Dashboard Setup)

To switch Supabase from sending a recovery link to sending a **6-digit OTP code**, follow these steps:

### Step 1: Open Supabase Dashboard
1. Log in to your [Supabase Dashboard](https://supabase.com/dashboard).
2. Select your Zaikuu project.

### Step 2: Navigate to Email Templates
1. Go to **Authentication** (in the left sidebar) $\rightarrow$ **Email Templates**.
2. Click on the **Reset Password** (or **Recovery**) template tab.

### Step 3: Update the Email Template to Display the OTP Code
Change the email body to render the `{{ .Token }}` variable instead of (or in addition to) the link:

#### Example Email Template:
```html
<h2>Reset Your Password</h2>
<p>Use the following 6-digit verification code to reset your password in the Zaikuu app:</p>

<div style="background-color: #f3f4f6; padding: 16px; font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; border-radius: 8px; margin: 20px 0;">
  {{ .Token }}
</div>

<p>This code will expire in 1 hour. If you did not request a password reset, you can safely ignore this email.</p>
```

### Step 4: Save Changes
1. Click **Save Changes** at the bottom.
2. Ensure **OTP Expiry** (under **Authentication** $\rightarrow$ **Email Auth**) is set to a reasonable duration (e.g. 3600 seconds / 1 hour).

---

## 4. Testing the Flow Once Configured

1. Open the app on the Login screen $\rightarrow$ Click **Forgot Password?**.
2. Enter your registered email and click **Send Verification Code**.
3. Check your email inbox for the 6-digit code.
4. Enter the code in `verifycode.tsx`.
5. Enter your new password and submit.
6. Log in with your new password.
