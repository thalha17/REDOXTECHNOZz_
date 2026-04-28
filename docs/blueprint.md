# **App Name**: HarvestHelp

## Core Features:

- Secure Multi-Role Authentication: Implement phone number OTP login for farmers and email/password authentication for officers and administrators, with role-based access control and routing.
- Multilingual User Interface: Provide full i18n support for the application, initially in English and Kannada, allowing users to switch languages seamlessly.
- Farmer Claim Submission & PDF Generation: Enable farmers to submit crop loss claims through a simple form, including photo uploads and auto GPS location capture. Upon submission, data is saved to Firestore, a PDF claim document is automatically generated, and a claim ID is provided with a download option.
- AI-powered Damage Analysis Tool: Utilize an AI tool to assist officers by analyzing uploaded crop damage images, potentially suggesting the cause or severity of loss, to aid in claim verification.
- Claim Status Tracking for Farmers: Allow farmers to track the status of their submitted claims by entering their phone number, viewing status updates (Pending, Under Review, Approved, Rejected) with color-coded badges and rejection reasons.
- Officer Claim Management Dashboard: Provide a dashboard for agricultural officers to view, filter, and manage claims assigned to their district, allowing them to approve, reject (with reason), or mark claims as 'Under Review' with real-time Firestore updates.
- Location-Based Services & Nearby Offices: Integrate Google Maps to display nearest agricultural offices and Common Service Centres (CSCs) based on the farmer's GPS location.

## Style Guidelines:

- Primary Color: A vibrant forest green (#2E7D32) representing nature, growth, and stability, grounding the interface.
- Background Color: A very pale, desaturated green (#EEF5EF), providing a calm, natural canvas that subtly connects to the primary theme.
- Accent Color: A warm amber (#F59E0B) for highlighting important actions and interactive elements, providing a clear visual contrast and warmth.
- Headline and Body Font: 'Inter' (sans-serif) for its high legibility and neutral, modern appearance, ensuring clarity across all content, especially forms and reports.
- Employ simple, universally recognizable icons for crop types, loss causes, and navigation, catering to users with varying literacy levels.
- Adopt a mobile-first responsive design with large, clear buttons and simplified forms to ensure optimal usability and accessibility for farmers primarily using mobile devices.
- Incorporate subtle animations for loading states and asynchronous operations, providing clear feedback to the user and enhancing perceived performance without distraction.