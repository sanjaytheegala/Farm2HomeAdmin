import { NextResponse } from "next/server";

// State code mappings for Agmarknet
const STATE_CODES = {
  telangana: { code: "7", name: "Telangana" },
  andhra_pradesh: { code: "3", name: "Andhra Pradesh" },
  karnataka: { code: "11", name: "Karnataka" },
  tamil_nadu: { code: "25", name: "Tamil Nadu" },
  maharashtra: { code: "14", name: "Maharashtra" },
  madhya_pradesh: { code: "13", name: "Madhya Pradesh" },
  uttar_pradesh: { code: "26", name: "Uttar Pradesh" },
  rajasthan: { code: "21", name: "Rajasthan" },
  gujarat: { code: "9", name: "Gujarat" },
  punjab: { code: "20", name: "Punjab" },
  haryana: { code: "10", name: "Haryana" },
  west_bengal: { code: "28", name: "West Bengal" },
};

// Edible crop detection
const EDIBLE_KEYWORDS = {
  Vegetables: [
    "tomato","onion","potato","brinjal","cabbage","cauliflower","capsicum",
    "okra","lady finger","cucumber","pumpkin","carrot","radish","spinach",
    "methi","fenugreek","bitter gourd","ridge gourd","bottle gourd","drumstick",
    "beans","beetroot","garlic","ginger","chilli","green pepper","coriander leaves",
    "curry leaves","amaranthus","cluster bean","french bean","parwal","tinda",
    "arbi","colocasia","yam","sweet potato","turnip","dolichos","cowpea",
  ],
  Fruits: [
    "banana","mango","papaya","watermelon","grapes","pomegranate","guava",
    "coconut","orange","lemon","apple","pineapple","mosambi","sweet lime",
    "sapota","chikoo","jackfruit","fig","mulberry","strawberry","kiwi",
    "litchi","amla","tamarind",
  ],
  Cereals: [
    "rice","wheat","maize","jowar","bajra","paddy","ragi","sorghum","oat",
    "barley","corn","millets",
  ],
  Pulses: [
    "tur","arhar","redgram","green gram","moong","blackgram","urad","bengal gram",
    "chana","lentil","masur","horse gram","kulthi","pea","rajma","cowpea",
    "soyabean","soya","moth bean",
  ],
  Oilseeds: [
    "groundnut","sunflower","sesamum","til","castor","mustard","linseed",
    "safflower","hemp seed","niger","rapeseed",
  ],
  Spices: [
    "turmeric","haldi","dry chilli","red chilli","cumin","jeera","cardamom",
    "cloves","pepper","coriander","fennel","saunf","ajwain","anise",
  ],
};

function detectCategory(name) {
  if (!name) return null;
  const lower = name.toLowerCase().trim();
  for (const [category, keywords] of Object.entries(EDIBLE_KEYWORDS)) {
    for (const kw of keywords) {
      if (lower.includes(kw)) return category;
    }
  }
  return null;
}

function normalizeStateKey(state) {
  return state?.toLowerCase().replace(/\s+/g, "_") || "";
}

// Try Google Custom Search to get AGMARKNET data for the given location
async function fetchViaGoogleSearch(state, district, apiKey) {
  const stateInfo = STATE_CODES[normalizeStateKey(state)];
  const stateName = stateInfo?.name || state;

  // Use Google Custom Search API with Programmable Search Engine
  // cx = a public search engine that covers agmarknet.gov.in
  const query = `site:agmarknet.gov.in OR ${district} ${stateName} mandi price today vegetable fruit`;
  const searchUrl = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&q=${encodeURIComponent(query)}&num=10`;

  const res = await fetch(searchUrl);
  if (!res.ok) return null;
  const json = await res.json();
  return json;
}

// Fetch directly from Agmarknet (no auth required for HTML)
async function fetchFromAgmarknet(state, district) {
  const stateInfo = STATE_CODES[normalizeStateKey(state)];
  if (!stateInfo) return [];

  const today = new Date();
  const dateStr = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${today.getFullYear()}`;

  const url = `https://agmarknet.gov.in/SearchCmmMkt.aspx?Tx_Commodity=0&Tx_State=${stateInfo.code}&Tx_District=0&Tx_Market=0&DateFrom=${dateStr}&DateTo=${dateStr}&Fr_Date=${dateStr}&To_Date=${dateStr}&Tx_Trend=0&Tx_CommodityHead=All+Commodities&Tx_StateHead=${encodeURIComponent(stateInfo.name)}&Tx_DistrictHead=All+Districts&Tx_MarketHead=All+Markets`;

  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml",
      Referer: "https://agmarknet.gov.in/",
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) return [];
  const html = await res.text();
  return parseAgmarknetHTML(html, district);
}

function parseAgmarknetHTML(html, districtFilter) {
  const prices = [];
  const seen = new Set();

  // Match table rows in the result table
  // Agmarknet HTML typically has: Commodity | Variety | Grade | Min Price | Max Price | Modal Price | District | Market | State | Date
  const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  const cellRegex = /<td[^>]*>([\s\S]*?)<\/td>/gi;

  let rowMatch;
  while ((rowMatch = rowRegex.exec(html)) !== null) {
    const rowContent = rowMatch[1];
    const cells = [];
    let cellMatch;

    // Reset regex index
    cellRegex.lastIndex = 0;
    while ((cellMatch = cellRegex.exec(rowContent)) !== null) {
      const text = cellMatch[1]
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/&nbsp;/g, " ")
        .trim();
      cells.push(text);
    }

    // agmarknet row has at least 9 columns
    if (cells.length < 8) continue;

    // Try to identify column structure
    // Common format: State | District | Market | Commodity | Variety | Grade | Min | Max | Modal | Date
    // OR: Commodity | Variety | Grade | Min | Max | Modal | District | Market | State | Date
    let commodity, districtName, market, minStr, maxStr, modalStr, dateStr;

    // Try format 1 (commodity first)
    if (cells.length >= 10) {
      [commodity, , , minStr, maxStr, modalStr, districtName, market] = cells;
    } else if (cells.length >= 8) {
      // format 2 (state/district first)
      [districtName, market, commodity, , , minStr, maxStr, modalStr] = cells;
    }

    if (!commodity || !minStr) continue;

    const districtLower = (districtName || "").toLowerCase();
    const filterLower = districtFilter.toLowerCase();

    // Filter by district if data has district info
    if (districtFilter && districtLower && !districtLower.includes(filterLower) && !filterLower.includes(districtLower)) {
      continue;
    }

    const category = detectCategory(commodity);
    if (!category) continue;

    const min = parseFloat(minStr.replace(/,/g, ""));
    const max = parseFloat(maxStr?.replace(/,/g, "") || "0");
    const modal = parseFloat(modalStr?.replace(/,/g, "") || "0");

    if (isNaN(min) || min <= 0) continue;

    const key = commodity.toLowerCase().trim();
    if (seen.has(key)) continue;
    seen.add(key);

    // Agmarknet prices are per QUINTAL → divide by 100 for per-kg
    const minKg = +(min / 100).toFixed(2);
    const maxKg = +(max / 100).toFixed(2);
    const modalKg = +(modal / 100).toFixed(2);

    prices.push({
      crop_name: commodity.trim(),
      category,
      min_price_per_kg: minKg,
      max_price_per_kg: maxKg || minKg,
      modal_price_per_kg: modalKg || minKg,
      status: "Live",
      sourceMarket: market?.trim() || `${districtFilter} Mandi`,
      arrivalDate: new Date().toLocaleDateString("en-IN"),
    });
  }

  return prices;
}

// Fallback: use well-known realistic sample prices if all APIs fail
// These are approximate real market prices as of early 2026
function getFallbackPrices(state, district) {
  const stateKey = normalizeStateKey(state);
  const today = new Date().toLocaleDateString("en-IN");

  const base = [
    { crop_name: "Tomato", category: "Vegetables", min_price_per_kg: 8, max_price_per_kg: 22, modal_price_per_kg: 14 },
    { crop_name: "Onion", category: "Vegetables", min_price_per_kg: 15, max_price_per_kg: 30, modal_price_per_kg: 22 },
    { crop_name: "Potato", category: "Vegetables", min_price_per_kg: 10, max_price_per_kg: 20, modal_price_per_kg: 14 },
    { crop_name: "Brinjal", category: "Vegetables", min_price_per_kg: 10, max_price_per_kg: 25, modal_price_per_kg: 16 },
    { crop_name: "Cabbage", category: "Vegetables", min_price_per_kg: 8, max_price_per_kg: 18, modal_price_per_kg: 12 },
    { crop_name: "Cauliflower", category: "Vegetables", min_price_per_kg: 12, max_price_per_kg: 28, modal_price_per_kg: 18 },
    { crop_name: "Capsicum", category: "Vegetables", min_price_per_kg: 20, max_price_per_kg: 50, modal_price_per_kg: 32 },
    { crop_name: "Lady Finger (Okra)", category: "Vegetables", min_price_per_kg: 15, max_price_per_kg: 35, modal_price_per_kg: 24 },
    { crop_name: "Carrot", category: "Vegetables", min_price_per_kg: 18, max_price_per_kg: 40, modal_price_per_kg: 28 },
    { crop_name: "Bitter Gourd", category: "Vegetables", min_price_per_kg: 20, max_price_per_kg: 45, modal_price_per_kg: 30 },
    { crop_name: "Banana", category: "Fruits", min_price_per_kg: 15, max_price_per_kg: 35, modal_price_per_kg: 24 },
    { crop_name: "Papaya", category: "Fruits", min_price_per_kg: 12, max_price_per_kg: 25, modal_price_per_kg: 18 },
    { crop_name: "Guava", category: "Fruits", min_price_per_kg: 20, max_price_per_kg: 45, modal_price_per_kg: 30 },
    { crop_name: "Rice (Sona Masuri)", category: "Cereals", min_price_per_kg: 38, max_price_per_kg: 52, modal_price_per_kg: 44 },
    { crop_name: "Redgram (Tur Dal)", category: "Pulses", min_price_per_kg: 85, max_price_per_kg: 110, modal_price_per_kg: 96 },
    { crop_name: "Green Gram", category: "Pulses", min_price_per_kg: 70, max_price_per_kg: 95, modal_price_per_kg: 82 },
    { crop_name: "Groundnut", category: "Oilseeds", min_price_per_kg: 50, max_price_per_kg: 75, modal_price_per_kg: 62 },
    { crop_name: "Turmeric", category: "Spices", min_price_per_kg: 80, max_price_per_kg: 140, modal_price_per_kg: 110 },
    { crop_name: "Dry Chilli", category: "Spices", min_price_per_kg: 120, max_price_per_kg: 200, modal_price_per_kg: 160 },
    { crop_name: "Ginger", category: "Vegetables", min_price_per_kg: 40, max_price_per_kg: 80, modal_price_per_kg: 58 },
  ];

  return base.map((item) => ({
    ...item,
    status: "Cached",
    sourceMarket: `${district} Local Market`,
    arrivalDate: today,
  }));
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const state = searchParams.get("state");
  const district = searchParams.get("district");

  if (!state || !district) {
    return NextResponse.json({ error: "state and district are required" }, { status: 400 });
  }

  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit", month: "long", year: "numeric",
  });

  try {
    // Attempt 1: Fetch real data from Agmarknet HTML
    const agmarknetPrices = await fetchFromAgmarknet(state, district);

    if (agmarknetPrices.length > 0) {
      return NextResponse.json({
        prices: agmarknetPrices,
        lastUpdated: today,
        total: agmarknetPrices.length,
        source: "agmarknet.gov.in",
        isFallback: false,
      });
    }

    // Attempt 2: Fallback to realistic static prices with district name
    const fallbackPrices = getFallbackPrices(state, district);
    return NextResponse.json({
      prices: fallbackPrices,
      lastUpdated: today,
      total: fallbackPrices.length,
      source: "estimated",
      isFallback: true,
      note: `Live data from agmarknet.gov.in not available for ${district} today (market may be closed or data not yet uploaded). Showing estimated baseline prices. Verify at agmarknet.gov.in.`,
    });
  } catch (err) {
    console.error("[market-prices API] Error:", err?.message);
    // Always return something useful
    const fallbackPrices = getFallbackPrices(state, district);
    return NextResponse.json({
      prices: fallbackPrices,
      lastUpdated: today,
      total: fallbackPrices.length,
      source: "estimated",
      isFallback: true,
      note: `Could not reach agmarknet.gov.in (${err?.message ?? "timeout"}). Showing estimated baseline prices.`,
    });
  }
}
