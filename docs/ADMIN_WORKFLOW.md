# Farm2Home Admin Console: Detailed Workflow & AI Logic

This document serves as the master reference for the administrative capabilities, AI flows, and data logic within the Farm2Home platform.

## 1. Market Intelligence Console (Pricing)
- **Goal**: Provide high-precision, standardized market rates (Price per KG in INR) to all users.
- **Workflow**:
    1. **Selection**: Admin selects a State and a District (e.g., Telangana -> Nizamabad).
    2. **AI Trigger**: Clicking "Search" starts a Genkit Flow.
    3. **Source Aggregation**: Gemini searches 15+ authoritative sources (Agmarknet, e-NAM, MCX, local regional newspapers like Eenadu/Sakshi).
    4. **Logic - District Isolation**: The AI is strictly instructed to only return data relevant to the selected district and its local markets.
    5. **Logic - Unit Conversion & Terminology**: Gemini converts all prices (Source / 100) if they are in Quintals to ensure a standard **Price per KG in INR**.
    6. **Review & Publish**: Admin reviews the rates and clicks "Publish Selected". This updates the `market_rates` collection for that district.

## 2. Inventory Management & Live AI Lookup
- **Goal**: Oversee farmer listings and ensure price transparency.
- **Workflow**:
    1. **Comparison**: The system displays the Farmer's asking price alongside the verified Market Price.
    2. **Live AI Lookup**: If a market rate is missing, the Admin can click **"Ask AI"**. This triggers a targeted Gemini search specifically for that crop name in the current district context to find today's price per KG using real-time web intelligence.

## 3. AI Vision Audit (Quality Control)
- **Goal**: Filter out non-agricultural images to maintain a professional marketplace.
- **Workflow**:
    1. **Automatic Queueing**: New listings default to "pending" status.
    2. **AI Vision Protocol**: Gemini Vision analyzes images.
        - `verified`: Clear agricultural produce.
        - `invalid`: Irrelevant content (people, blank screens, vehicles, etc.).
    3. **Audit Queue**: Admin reviews the **Vision Audit** page. Flagged items include a `verificationReason` provided by the AI.
    4. **Manual Override**: Admins can "Force Approve" or "Reject & Remove" based on the visual evidence.

## 4. Support Operations & Priority Summary
- **Goal**: Efficiently handle user complaints and feedback.
- **Workflow**:
    1. **Data Pull**: Retrieves all raw complaints from Firestore.
    2. **AI Analysis**: Gemini identifies recurring themes across all messages.
    3. **Priority Engine**: Gemini assigns a priority (Critical, High, Medium, Low) based on impact and urgency.
    4. **Action Recommendation**: For each priority issue, the AI suggests a specific resolution path for the Admin.

## 5. Market Demand & Supply Gap Intelligence
- **Goal**: Identify marketplace shortages and surpluses.
- **Workflow**:
    1. **Gap Analysis**: The system compares `market_demands` (consumer needs) against `crops` (farmer supply).
    2. **Shortage Detection**: Highlights commodities where demand exceeds supply in a specific district.
    3. **Intelligence Matrix**: Provides a "Supply-Demand Matrix" for the Admin to coordinate better logistics or farmer outreach.

## 6. Strategic Business Analytics
- **Goal**: Convert raw database records into actionable business strategies.
- **Workflow**:
    1. **AI Analysis**: Gemini identifies the **Top Performing Crop** based on sales volume.
    2. **Trend Prediction**: Gemini provides a **7-day trend prediction** using historical seasonality and current market sentiment.
    3. **Recommendation**: Admin receives actionable advice for logistics and pricing optimization.

## 7. Security & Auth Guard
- **Restricted Access**: Only the email `eagletheegala@gmail.com` is granted entry.
- **Rules**: Firestore Security Rules ensure that only this authenticated Admin can modify `market_rates`, `roles_admin`, and crop verification statuses.
