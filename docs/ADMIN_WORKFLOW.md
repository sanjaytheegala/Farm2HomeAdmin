# Farm2Home Admin Console: Workflow & AI Logic

This document explains the high-level logic and features of the administrative portal.

## 1. Market Price Intelligence
- **Core Goal**: Provide high-precision daily market rates standardized to **Price per KG**.
- **Process**:
    1. Admin selects **State** (e.g., Telangana) -> **District** (e.g., Nizamabad).
    2. AI fetches data from 15+ sources (Agmarknet, e-NAM, etc.).
    3. AI performs **Unit Conversion**: (Price / 100) if source is in Quintals.
    4. Admin reviews the zebra-striped table.
    5. Admin clicks **Publish to App** -> Data is stored/overwritten in Firestore `/market_rates`.

## 2. AI Crop Verification
- **Goal**: Prevent spam or non-agricultural uploads.
- **Process**:
    1. Admin views the **Inventory** tab.
    2. Clicks the **Sparkles icon** (AI Verify).
    3. Gemini Vision checks the image:
        - `verified`: Agriculture-related image.
        - `invalid`: Non-crop image (cars, people, etc.).
    4. Firestore status and reasoning are updated automatically.

## 3. Strategic Analytics
- **Goal**: Decision support for logistics and pricing.
- **Process**:
    1. Admin navigates to **AI Analytics**.
    2. Clicks **Generate Smart Report**.
    3. Gemini reads `orders` and `users` data.
    4. Outputs: Performance Summary, Top Crop, 7-Day Trend Prediction, and Admin Recommendation.

## 4. Security & Access
- **Admin**: Hardcoded to `eagletheegala@gmail.com`.
- **Rules**: Firestore Security Rules prevent unauthorized price updates or deletion of records by non-admins.
- **Auth Guard**: Client-side redirection ensures unauthorized users cannot access any part of the console.

## 5. Technical Stack
- **AI Engine**: Google Gemini 2.0 Flash via Genkit.
- **Database**: Cloud Firestore.
- **Frontend**: Next.js 15 (App Router), Tailwind CSS, Lucide Icons.
