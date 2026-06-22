# Plan: Add "SMS for AI API Registration" Page

This document outlines the plan to add a new "SMS for AI API Registration" page to the System Settings.

## 1. New Component

- **File Path:** `src/components/SmsForAiApiRegistration.tsx`
- **Description:** A new React functional component that will contain the form for API registration.

### Component Structure

The component will include the following input fields:

- **API Key:** A password input field for the API key.
- **API Secret:** A password input field for the API secret.
- **Provider:** A text input field for the SMS provider's name.

## 2. Integration with `SystemSettings.tsx`

To integrate the new page, the following changes will be made to `src/components/SystemSettings.tsx`:

- **Import:** Import the `SmsForAiApiRegistration` component.
- **Tab:** Add a new `TabsTrigger` to the `TabsList` with the label "SMS for AI API".
- **Content:** Add a new `TabsContent` that renders the `SmsForAiApiRegistration` component.

## 3. State Management

- The `SmsForAiApiRegistration` component will manage its own state for the form fields.
- A "Save" button will be included to handle the submission of the form. Initially, this will log the form data to the console.

## 4. Styling

- The new component will utilize the existing UI components from `src/components/ui/` to ensure a consistent design. This includes using `Card`, `CardHeader`, `CardTitle`, `CardContent`, `Label`, `Input`, and `Button`.
