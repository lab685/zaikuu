# Help Components

This folder contains all the components related to the help and support screen, providing a clean and modular architecture.

## Components

### `HelpHeader.tsx`

- Header component with back button and title
- Consistent styling with app theme

### `QuickContactSection.tsx`

- Grid of quick contact options (Call, Email, WhatsApp, Live Chat)
- Each option displays icon, title, and subtitle
- Handles contact actions through helper functions

### `FAQSection.tsx`

- Expandable FAQ list component
- Shows/hides answers on question tap
- Proper visual indicators for expanded state
- Handles FAQ toggle logic

### `ContactForm.tsx`

- Contact form with subject and message fields
- Form validation and submission handling
- Proper input styling and accessibility

### `EmergencyContact.tsx`

- Emergency support section with prominent styling
- Red-themed design to indicate urgency
- Direct emergency contact functionality

## Helper Functions

The helper functions are located in `helpers/helpHelpers.ts`:

- `getFAQData()` - Returns FAQ questions and answers
- `getContactOptions()` - Returns contact options with actions
- `validateContactForm()` - Validates contact form fields
- `handleEmergencyContact()` - Handles emergency contact action

## Data Structures

### `FAQItem`

```typescript
interface FAQItem {
  question: string;
  answer: string;
}
```

### `ContactOption`

```typescript
interface ContactOption {
  title: string;
  subtitle: string;
  icon: string;
  action: () => void;
}
```

### `ContactForm`

```typescript
interface ContactForm {
  subject: string;
  message: string;
}
```

## Usage

```tsx
import {
  HelpHeader,
  QuickContactSection,
  FAQSection,
  ContactForm,
  EmergencyContact,
} from "@/components/Common/Help";

// Use components in your screen
<HelpHeader />
<QuickContactSection contactOptions={contactOptions} />
<FAQSection
  faqData={faqData}
  expandedFAQ={expandedFAQ}
  onToggleFAQ={handleToggleFAQ}
/>
<ContactForm
  contactForm={contactForm}
  onUpdateForm={setContactForm}
  onSubmit={handleSubmitContact}
/>
<EmergencyContact />
```

## Features

- **Quick Contact Options**: Multiple ways to reach support
- **FAQ System**: Expandable questions and answers
- **Contact Form**: Direct message submission
- **Emergency Support**: Prominent emergency contact
- **Responsive Design**: Works on all screen sizes
- **Accessibility**: Proper touch targets and contrast
