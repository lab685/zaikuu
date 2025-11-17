# About Components

This folder contains all the components related to the about screen, providing a clean and modular architecture.

## Components

### `AboutHeader.tsx`

- Header component with back button and title
- Consistent styling with app theme

### `AppLogoInfo.tsx`

- App logo, name, tagline, and version display
- Centered layout with branded styling

### `MissionStatement.tsx`

- Mission statement in a card layout
- Describes the app's purpose and goals

### `FeaturesSection.tsx`

- List of key app features
- Each feature has icon, title, and description
- Grid layout for better organization

### `TeamSection.tsx`

- Team members information
- Shows team roles and responsibilities
- Card-based layout with separators

### `SocialLinksSection.tsx`

- Social media and website links
- Grid layout with icons and labels
- Handles external link opening

### `LegalSection.tsx`

- Legal and privacy links
- Privacy Policy, Terms of Service, Licenses
- Proper navigation indicators

### `CopyrightFooter.tsx`

- Copyright information and credits
- App attribution and year

## Helper Functions

The helper functions are located in `helpers/aboutHelpers.ts`:

- `getAppFeatures()` - Returns app features list
- `getSocialLinks()` - Returns social media links
- `getTeamMembers()` - Returns team information
- `openPrivacyPolicy()` - Opens privacy policy
- `openTermsOfService()` - Opens terms of service
- `openLicenses()` - Opens licenses page

## Data Structures

### `Feature`

```typescript
interface Feature {
  icon: string;
  title: string;
  description: string;
}
```

### `SocialLink`

```typescript
interface SocialLink {
  name: string;
  icon: string;
  url: string;
}
```

### `TeamMember`

```typescript
interface TeamMember {
  name: string;
  role: string;
}
```

## Usage

```tsx
import {
  AboutHeader,
  AppLogoInfo,
  MissionStatement,
  FeaturesSection,
  TeamSection,
  SocialLinksSection,
  LegalSection,
  CopyrightFooter,
} from "@/components/Common/About";

// Use components in your screen
<AboutHeader />
<AppLogoInfo />
<MissionStatement />
<FeaturesSection features={features} />
<TeamSection teamMembers={teamMembers} />
<SocialLinksSection socialLinks={socialLinks} />
<LegalSection />
<CopyrightFooter />
```

## Features

- **App Information**: Logo, name, version, mission
- **Feature Showcase**: Key app capabilities
- **Team Information**: Development team details
- **Social Links**: Connect with the company
- **Legal Compliance**: Privacy and terms links
- **Professional Design**: Clean, branded appearance
- **External Links**: Proper link handling
