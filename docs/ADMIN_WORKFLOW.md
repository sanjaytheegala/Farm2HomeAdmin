# Farm2Home Admin Console: Master Operational Reference

This document serves as the final master reference for the administrative capabilities, AI flows, and UI logic within the Farm2Home platform.

## 1. High-Precision Market Intelligence (Pricing)
- **Goal**: Provide standardized, location-specific market rates (INR per KG) using real-time web intelligence.
- **Workflow**:
    1. **Selection**: Admin selects a State and District.
    2. **AI Trigger**: Clicking "Search" or "Sync All Rates" triggers a Genkit Flow.
    3. **Source Aggregation**: Gemini searches 15+ authoritative sources (Agmarknet, e-NAM, regional newspapers like Eenadu/Sakshi).
    4. **Unit Conversion**: Gemini automatically converts all prices from Quintals to KG (Source / 100).
    5. **Publish**: Admin approves the AI data, syncing it to the public `market_rates` collection.

## 2. User Management & Inventory Audit
- **Goal**: Oversee participants and verify individual farmer listings.
- **Workflow**:
    1. **Directory**: Admin manages farmers and consumers via the User Directory.
    2. **Audit Dialog**: Clicking the "Audit" (Leaf) icon opens a specialized view of a farmer's total inventory.
    3. **High-Precision Toggle**: A single button allows the Admin to switch a crop listing between `Verified` (Check) and `Invalid` (Cross).
    4. **Navigation**: An orange "Back" arrow ensures seamless return to the main directory.

## 3. AI Vision Quality Protocol
- **Goal**: Automated filtering of non-agricultural images.
- **Workflow**:
    1. **Automatic Scan**: Gemini Vision analyzes all new uploads.
    2. **Flagging Logic**: Irrelevant images (people, vehicles, blank screens) are automatically marked as `invalid`.
    3. **Admin Queue**: Admin reviews flagged items in the **Vision Audit** page and decides on "Force Approve" or permanent "Removal".

## 4. Priority Support & AI Summarization
- **Goal**: Identify and resolve critical user issues using language intelligence.
- **Workflow**:
    1. **Data Pull**: Retrieves raw complaints from Firestore.
    2. **AI Summarization**: Gemini identifies "Recurring Themes" across all tickets.
    3. **Priority Engine**: Gemini assigns a status (Critical, High, Medium, Low) and suggests an **Action Recommendation** for the Admin.

## 5. Market Demand & Supply Gap Intelligence
- **Goal**: Coordinate marketplace logistics by identifying shortages.
- **Workflow**:
    1. **Gap Analysis**: The matrix compares `market_demands` (logged buyer needs) against `crops` (active farmer inventory).
    2. **Shortage Detection**: Highlights commodities where demand exceeds supply in a specific district (e.g., "Rice Shortage: 500KG").
    3. **Intelligence Gap**: Admin uses this report to guide outreach to farmers in surplus areas.

## 6. Strategic Business Analytics
- **Goal**: Predictive modeling for platform growth.
- **Workflow**:
    1. **Trend Prediction**: Gemini provides a **7-day trend prediction** based on sales volume and historical seasonality.
    2. **Top Performer**: Automatically identifies the highest-performing commodity.
    3. **Recommendations**: Admin receives actionable advice for pricing adjustments and logistics optimization.

## 7. Security & Access Protocol
- **Hardened Access**: Restricted to authenticated email `eagletheegala@gmail.com`.
- **Theme-Aware UI**: A smooth reveal animation switches between Light and Dark modes while ensuring high-precision contrast for all input data.
- **Firestore Rules**: Strict write access for administrative collections ensures data integrity.
