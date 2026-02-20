# Farm2Home Admin Console: Detailed Workflow & AI Logic

This document serves as the master reference for the administrative capabilities, AI flows, and data logic within the Farm2Home platform.

## 1. Market Intelligence Console (Pricing)
- **Goal**: Provide high-precision, standardized market rates (Price per KG in INR) to all users.
- **Workflow**:
    1. **Selection**: Admin selects a State and a District (e.g., Telangana -> Nizamabad).
    2. **AI Trigger**: Clicking "Search" starts a Genkit Flow.
    3. **Source Aggregation**: Gemini searches 15+ authoritative sources (Agmarknet, e-NAM, MCX, local regional newspapers).
    4. **Logic - District Isolation**: The AI is strictly instructed to only return data relevant to the selected district and its local markets.
    5. **Logic - Unit Conversion & Terminology**: Gemini converts all prices (Source / 100) if they are in Quintals to ensure a standard **Price per KG in INR**. It also prioritizes standardized terms like "Rice" instead of "Paddy" for better consumer matching.
    6. **Review & Publish**: Admin reviews the rates and clicks "Publish Selected". This updates the `market_rates` collection for that district.

## 2. Inventory Management & Live AI Lookup
- **Goal**: Oversee farmer listings and ensure price transparency.
- **Workflow**:
    1. **Comparison**: The system displays the Farmer's asking price alongside the verified Market Price (if available).
    2. **Live AI Lookup**: If a market rate is missing, the Admin can click **"Ask AI"**. This triggers a targeted Gemini search specifically for that crop name in the current district context to find today's price per KG.
    3. **Organization**: A minimalist **Filters** button allows sorting by any table heading (Price, Qty, Name) to identify outliers or low-stock items quickly.

## 3. AI Vision Audit (Quality Control)
- **Goal**: Filter out non-agricultural images to maintain a professional marketplace.
- **Workflow**:
    1. **Automatic Queueing**: New listings default to "pending" status.
    2. **AI Vision Protocol**: The system uses Gemini Vision to analyze images.
        - `verified`: Clear agricultural produce.
        - `invalid`: Irrelevant content (people, blank screens, vehicles, etc.).
    3. **Audit Queue**: Admin reviews the **Vision Audit** page. Flagged items include a `verificationReason` provided by the AI.
    4. **Manual Override**: Admins can "Force Approve" or "Reject & Remove" based on the visual evidence.

## 4. Strategic Business Analytics
- **Goal**: Convert raw database records into actionable business strategies.
- **Workflow**:
    1. **Data Pull**: The system retrieves the latest `orders` and `users` data.
    2. **AI Analysis**: Gemini identifies the **Top Performing Crop** based on sales volume.
    3. **Trend Prediction**: Gemini provides a **7-day trend prediction** using historical seasonality and current market sentiment.
    4. **Recommendation**: Admin receives actionable advice for logistics and pricing optimization.

## 5. Security & Auth Guard
- **Restricted Access**: Only the email `eagletheegala@gmail.com` is granted entry.
- **Rules**: Firestore Security Rules ensure that only this authenticated Admin can modify `market_rates`, `roles_admin`, and crop verification statuses. The UI removes "LIVE" badges and other distractions for a focused workstation environment.
