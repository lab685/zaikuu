## Why app.config.js is Better

### Advantages:

1. **Dynamic Configuration**: Use environment variables and conditional logic
2. **Secure Secrets**: Inject sensitive files at build time (e.g., `google-services.json`)
3. **Environment-Specific**: Different configs for dev, staging, production
4. **Better CI/CD**: Easier integration with build pipelines
5. **Type Safety**: Can use TypeScript (`app.config.ts`)
6. **Programmatic**: Full JavaScript capabilities

### When to Use Each:

- **app.json**: Simple projects, static configuration only
- **app.config.js**: Production apps, multiple environments, secrets management
- **app.config.ts**: TypeScript projects needing type safety

---

## What Changed

### Before (app.json):

```json
{
  "expo": {
    "name": "ZaiKuu",
    "extra": {
      "eas": {
        "projectId": "13faa404-2c78-46b0-aaae-6f413402443c"
      }
    }
  }
}
```

### After (app.config.js):

```javascript
module.exports = ({ config }) => ({
  ...config,
  name: "ZaiKuu",
  android: {
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON,
  },
  extra: {
    ...config.extra,
    eas: {
      projectId: "13faa404-2c78-46b0-aaae-6f413402443c",
    },
  },
});
```

---

## Migration Steps Completed

### 1. ✅ Created app.config.js

- Converted all settings from `app.json`
- Added dynamic `googleServicesFile` support
- Maintained all existing configuration

### 2. ✅ Updated .gitignore

Added sensitive files:

```
google-services.json
GoogleService-Info.plist
```

### 3. ✅ Updated Notification Service

Now uses both environment variable and config:

```javascript
const projectId =
  process.env.EXPO_PUBLIC_PROJECT_ID ||
  Constants.expoConfig?.extra?.eas?.projectId;
```

### 4. ✅ Kept .env File

Environment variables still work the same way.

---

## What You Can Do Now

### 1. Environment-Specific Builds

```javascript
// app.config.js
module.exports = ({ config }) => {
  const isDev = process.env.APP_ENV === "development";
  const isStaging = process.env.APP_ENV === "staging";
  const isProd = process.env.APP_ENV === "production";

  return {
    ...config,
    name: isDev ? "ZaiKuu Dev" : "ZaiKuu",
    slug: isDev ? "zaikuu-dev" : "zaikuu",
    extra: {
      ...config.extra,
      apiUrl: isDev
        ? "http://localhost:3000"
        : isStaging
          ? "https://staging-api.zaikuu.com"
          : "https://api.zaikuu.com",
    },
  };
};
```

### 2. Secure Google Services File

Instead of committing `google-services.json`, use EAS Secrets:

```bash
# Store the file as a secret
eas secret:create --scope project --name GOOGLE_SERVICES_JSON \
  --type file --value ./google-services.json

# It will be automatically injected during build
```

### 3. Dynamic App Icons

```javascript
// app.config.js
module.exports = ({ config }) => {
  const isDev = process.env.APP_ENV === "development";

  return {
    ...config,
    icon: isDev ? "./assets/images/icon-dev.png" : "./assets/images/icon.png",
  };
};
```

### 4. Feature Flags

```javascript
// app.config.js
module.exports = ({ config }) => {
  return {
    ...config,
    extra: {
      ...config.extra,
      features: {
        enablePushNotifications: process.env.ENABLE_PUSH === "true",
        enableAnalytics: process.env.ENABLE_ANALYTICS === "true",
        debugMode: process.env.DEBUG_MODE === "true",
      },
    },
  };
};
```

Access in your app:

```javascript
import Constants from "expo-constants";

const features = Constants.expoConfig?.extra?.features;
if (features?.enablePushNotifications) {
  // Initialize push notifications
}
```

---

## Testing the Migration

### 1. Verify Config Loads

```bash
npx expo config --type public
```

### 2. Check Project ID

```bash
npx expo config | grep projectId
```

### 3. Test Build

```bash
# Development build
eas build --profile development --platform ios

# Production build
eas build --profile production --platform ios
```

---

## EAS Build Configuration

Update your `eas.json` to use secrets:

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "env": {
        "APP_ENV": "development"
      }
    },
    "staging": {
      "distribution": "internal",
      "env": {
        "APP_ENV": "staging"
      }
    },
    "production": {
      "env": {
        "APP_ENV": "production"
      }
    }
  }
}
```

---

## Best Practices

### 1. Never Commit Secrets

```gitignore
# Sensitive files
.env
.env.local
.env.*.local
google-services.json
GoogleService-Info.plist
*.p12
*.mobileprovision
```

### 2. Use EAS Secrets for CI/CD

```bash
# Environment variables
eas secret:create --scope project --name EXPO_PUBLIC_API_KEY --value "your-key"

# Files
eas secret:create --scope project --name GOOGLE_SERVICES_JSON \
  --type file --value ./google-services.json
```

### 3. Document Environment Variables

Create `.env.example`:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_PROJECT_ID=your-eas-project-id
APP_ENV=development
```

### 4. Validate Configuration

```javascript
// app.config.js
module.exports = ({ config }) => {
  // Validate required env vars
  const required = [
    "EXPO_PUBLIC_SUPABASE_URL",
    "EXPO_PUBLIC_SUPABASE_ANON_KEY",
  ];

  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required env vars: ${missing.join(", ")}`);
  }

  return {
    ...config,
    // ... rest of config
  };
};
```

---

## Troubleshooting

### Config Not Loading

```bash
# Clear cache
npx expo start -c

# Verify config
npx expo config
```

### Environment Variables Not Working

```bash
# Make sure .env is in root directory
# Restart development server
npx expo start -c
```

### Build Fails with Secrets

```bash
# List secrets
eas secret:list

# Delete and recreate
eas secret:delete --name GOOGLE_SERVICES_JSON
eas secret:create --scope project --name GOOGLE_SERVICES_JSON \
  --type file --value ./google-services.json
```

---

## Next Steps

1. ✅ **Migration Complete** - You can now delete `app.json` if you want
2. **Set up EAS Secrets** - Store `google-services.json` securely
3. **Create Environment Configs** - Add dev/staging/prod configurations
4. **Update CI/CD** - Use environment-specific builds
5. **Document Variables** - Create `.env.example` for your team

---

## Useful Commands

```bash
# View current config
npx expo config

# View public config (safe to share)
npx expo config --type public

# Validate config
npx expo config --type introspect

# Start with cleared cache
npx expo start -c

# Build with specific profile
eas build --profile production --platform all
```

---

## Resources

- [Expo Configuration Docs](https://docs.expo.dev/workflow/configuration/)
- [EAS Secrets](https://docs.expo.dev/build-reference/variables/)
- [Environment Variables](https://docs.expo.dev/guides/environment-variables/)
- [App Config Best Practices](https://docs.expo.dev/workflow/configuration/#dynamic-configuration)
