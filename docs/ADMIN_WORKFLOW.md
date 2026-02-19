# Farm2Home Admin Console: Detailed Workflow & AI Logic

This document serves as the master reference for the administrative capabilities, AI flows, and data logic within the Farm2Home platform.

## 1. Market Intelligence Console (Pricing)
- **Goal**: Provide high-precision, standardized market rates (Price per KG) to all users.
- **Workflow**:
    1. **Selection**: Admin selects a State and a District (e.g., Telangana -> Nizamabad).
    2. **AI Trigger**: Clicking "Fetch Official Market Rates" starts a Genkit Flow.
    3. **Source Aggregation**: Gemini searches 15+ authoritative sources (Agmarknet, e-NAM, MCX, local newspapers).
    4. **Logic - District Isolation**: The AI is strictly instructed to only return data relevant to the selected district.
    5. **Logic - Unit Conversion**: Gemini converts all prices (Source / 100) if they are in Quintals to ensure a standard **Price per KG**.
    6. **Review & Publish**: Admin reviews the zebra-striped table and clicks "Publish". This overwrites the `market_rates` collection for that district, ensuring "Today's Rate" is always accurate.

## 2. AI Inventory Verification (Quality Control)
- **Goal**: Ensure the marketplace remains professional by filtering out non-agricultural images.
- **Workflow**:
    1. **Farmer Upload**: A farmer listed a crop with an image.
    2. **AI Audit**: Admin clicks the **Sparkles icon** in the Inventory tab.
    3. **Gemini Vision**: The image is analyzed.
        - `verified`: Clear agricultural produce.
        - `invalid`: Irrelevant content (people, blank screens, vehicles).
    4. **Feedback**: The system saves a `verificationReason` and updates the status badge automatically.

## 3. Strategic Business Analytics (Decision Support)
- **Goal**: Convert raw database records into actionable business strategies.
- **Workflow**:
    1. **Data Pull**: The system retrieves the latest `orders` and `users` data.
    2. **AI Analysis**: Gemini identifies the **Top Performing Crop** based on volume.
    3. **Trend Prediction**: Gemini provides a **7-day trend prediction** using historical seasonality logic.
    4. **Recommendation**: Admin receives a text-based strategy for logistics and pricing optimization.

## 4. User & Transaction Management
- **User Hub**: Admin can filter between Farmers and Consumers, checking their verification status and contact details.
- **Order Tracking**: A central view of all sales history, allowing the Admin to monitor the platform's liquidity and fulfillment rates.

## 5. Security & Auth Guard
- **Restricted Access**: Only the email `eagletheegala@gmail.com` is granted entry.
- **Rules**: Firestore Security Rules (firestore.rules) ensure that only this authenticated Admin can modify `market_rates`, `roles_admin`, and crop verification statuses.
