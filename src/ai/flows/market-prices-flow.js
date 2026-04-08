'use server';
/**
 * Fetches real live mandi prices from data.gov.in AGMARKNET dataset
 * via our own Next.js API route (no Gemini quota needed).
 */

export async function fetchMarketPrices({ state, district }) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:9002";
  const url = `${baseUrl}/api/market-prices?state=${encodeURIComponent(state)}&district=${encodeURIComponent(district)}`;

  const res = await fetch(url, { cache: "no-store" });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || `API error ${res.status}`);
  }

  const data = await res.json();

  if (!data.prices || data.prices.length === 0) {
    throw new Error(
      data.note ||
        `No AGMARKNET data found for ${district}. Markets may be closed or data not yet uploaded for today.`
    );
  }

  return data;
}