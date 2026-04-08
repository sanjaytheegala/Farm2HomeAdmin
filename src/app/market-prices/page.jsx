
"use client";

import { useState } from "react";
import { collection, serverTimestamp } from "firebase/firestore";
import { useFirestore, addDocumentNonBlocking } from "@/firebase/index";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  TrendingUp,
  MapPin,
  Loader2,
  Send,
  RefreshCw,
  Wifi,
  AlertCircle,
  Database,
} from "lucide-react";
import { fetchMarketPrices } from "@/ai/flows/market-prices-flow";
import { toast } from "@/hooks/use-toast";

const STATES = [
  { value: "telangana", label: "Telangana" },
  { value: "andhra_pradesh", label: "Andhra Pradesh" },
  { value: "karnataka", label: "Karnataka" },
  { value: "tamil_nadu", label: "Tamil Nadu" },
  { value: "maharashtra", label: "Maharashtra" },
  { value: "madhya_pradesh", label: "Madhya Pradesh" },
  { value: "uttar_pradesh", label: "Uttar Pradesh" },
  { value: "rajasthan", label: "Rajasthan" },
  { value: "gujarat", label: "Gujarat" },
  { value: "punjab", label: "Punjab" },
  { value: "haryana", label: "Haryana" },
  { value: "west_bengal", label: "West Bengal" },
];

const DISTRICTS_BY_STATE = {
  telangana: [
    "Adilabad","Bhadradri Kothagudem","Hyderabad","Jagtial","Jangaon",
    "Jayashankar Bhupalpally","Jogulamba Gadwal","Kamareddy","Karimnagar",
    "Khammam","Kumuram Bheem","Mahabubabad","Mahabubnagar","Mancherial",
    "Medak","Medchal–Malkajgiri","Mulugu","Nagarkurnool","Nalgonda",
    "Narayanpet","Nirmal","Nizamabad","Peddapalli","Rajanna Sircilla",
    "Rangareddy","Sangareddy","Siddipet","Suryapet","Vikarabad",
    "Wanaparthy","Warangal","Hanamkonda","Yadadri Bhuvanagiri",
  ],
  andhra_pradesh: [
    "Alluri Sitharama Raju","Anakapalli","Anantapur","Annamayya","Bapatla",
    "Chittoor","East Godavari","Eluru","Guntur","Kakinada","Konaseema",
    "Krishna","Kurnool","Nandyal","Nellore","NTR","Palnadu",
    "Parvathipuram Manyam","Prakasam","Srikakulam","Sri Sathya Sai",
    "Tirupati","Visakhapatnam","Vizianagaram","West Godavari","YSR",
  ],
  karnataka: [
    "Bagalkot","Ballari","Belagavi","Bengaluru Rural","Bengaluru Urban",
    "Bidar","Chamarajanagara","Chikkaballapur","Chikkamagaluru","Chitradurga",
    "Dakshina Kannada","Davanagere","Dharwad","Gadag","Hassan","Haveri",
    "Kalaburagi","Kodagu","Kolar","Koppal","Mandya","Mysuru","Raichur",
    "Ramanagara","Shivamogga","Tumakuru","Udupi","Uttara Kannada",
    "Vijayanagara","Vijayapura","Yadgir",
  ],
  tamil_nadu: [
    "Ariyalur","Chengalpattu","Chennai","Coimbatore","Cuddalore","Dharmapuri",
    "Dindigul","Erode","Kallakurichi","Kancheepuram","Karur","Krishnagiri",
    "Madurai","Mayiladuthurai","Nagapattinam","Namakkal","Nilgiris",
    "Perambalur","Pudukkottai","Ramanathapuram","Ranipet","Salem",
    "Sivagangai","Tenkasi","Thanjavur","Theni","Thoothukudi",
    "Tiruchirappalli","Tirunelveli","Tirupathur","Tiruppur","Tiruvallur",
    "Tiruvannamalai","Tiruvarur","Vellore","Viluppuram","Virudhunagar",
  ],
  maharashtra: [
    "Ahmednagar","Akola","Amravati","Aurangabad","Beed","Bhandara","Buldhana",
    "Chandrapur","Dhule","Gadchiroli","Gondia","Hingoli","Jalgaon","Jalna",
    "Kolhapur","Latur","Mumbai City","Mumbai Suburban","Nagpur","Nanded",
    "Nandurbar","Nashik","Osmanabad","Palghar","Parbhani","Pune","Raigad",
    "Ratnagiri","Sangli","Satara","Sindhudurg","Solapur","Thane","Wardha",
    "Washim","Yavatmal",
  ],
  madhya_pradesh: [
    "Agar Malwa","Alirajpur","Anuppur","Ashoknagar","Balaghat","Barwani",
    "Betul","Bhind","Bhopal","Burhanpur","Chhatarpur","Chhindwara",
    "Damoh","Datia","Dewas","Dhar","Dindori","Guna","Gwalior","Harda",
    "Hoshangabad","Indore","Jabalpur","Jhabua","Katni","Khandwa","Khargone",
    "Mandla","Mandsaur","Morena","Narsinghpur","Neemuch","Panna","Raisen",
    "Rajgarh","Ratlam","Rewa","Sagar","Satna","Sehore","Seoni","Shahdol",
    "Shajapur","Sheopur","Shivpuri","Sidhi","Singrauli","Tikamgarh","Ujjain",
    "Umaria","Vidisha",
  ],
  uttar_pradesh: [
    "Agra","Aligarh","Allahabad","Ambedkar Nagar","Amethi","Amroha",
    "Auraiya","Azamgarh","Baghpat","Bahraich","Ballia","Balrampur","Banda",
    "Barabanki","Bareilly","Basti","Bhadohi","Bijnor","Budaun","Bulandshahr",
    "Chandauli","Chitrakoot","Deoria","Etah","Etawah","Farrukhabad","Fatehpur",
    "Firozabad","Gautam Buddha Nagar","Ghaziabad","Ghazipur","Gonda",
    "Gorakhpur","Hamirpur","Hapur","Hardoi","Hathras","Jalaun","Jaunpur",
    "Jhansi","Kannauj","Kanpur Dehat","Kanpur Nagar","Kasganj","Kaushambi",
    "Kheri","Kushinagar","Lalitpur","Lucknow","Maharajganj","Mahoba","Mainpuri",
    "Mathura","Mau","Meerut","Mirzapur","Moradabad","Muzaffarnagar","Pilibhit",
    "Pratapgarh","Raebareli","Rampur","Saharanpur","Sambhal","Sant Kabir Nagar",
    "Shahjahanpur","Shamli","Shravasti","Siddharthnagar","Sitapur","Sonbhadra",
    "Sultanpur","Unnao","Varanasi",
  ],
  rajasthan: [
    "Ajmer","Alwar","Banswara","Baran","Barmer","Bharatpur","Bhilwara","Bikaner",
    "Bundi","Chittorgarh","Churu","Dausa","Dholpur","Dungarpur","Hanumangarh",
    "Jaipur","Jaisalmer","Jalore","Jhalawar","Jhunjhunu","Jodhpur","Karauli",
    "Kota","Nagaur","Pali","Pratapgarh","Rajsamand","Sawai Madhopur","Sikar",
    "Sirohi","Sri Ganganagar","Tonk","Udaipur",
  ],
  gujarat: [
    "Ahmedabad","Amreli","Anand","Aravalli","Banaskantha","Bharuch","Bhavnagar",
    "Botad","Chhota Udaipur","Dahod","Dang","Devbhoomi Dwarka","Gandhinagar",
    "Gir Somnath","Jamnagar","Junagadh","Kheda","Kutch","Mahisagar","Mehsana",
    "Morbi","Narmada","Navsari","Panchmahal","Patan","Porbandar","Rajkot",
    "Sabarkantha","Surat","Surendranagar","Tapi","Vadodara","Valsad",
  ],
  punjab: [
    "Amritsar","Barnala","Bathinda","Faridkot","Fatehgarh Sahib","Fazilka",
    "Ferozepur","Gurdaspur","Hoshiarpur","Jalandhar","Kapurthala","Ludhiana",
    "Mansa","Moga","Mohali","Muktsar","Nawanshahr","Pathankot","Patiala",
    "Rupnagar","Sangrur","Tarn Taran",
  ],
  haryana: [
    "Ambala","Bhiwani","Charkhi Dadri","Faridabad","Fatehabad","Gurugram",
    "Hisar","Jhajjar","Jind","Kaithal","Karnal","Kurukshetra","Mahendragarh",
    "Nuh","Palwal","Panchkula","Panipat","Rewari","Rohtak","Sirsa","Sonipat","Yamunanagar",
  ],
  west_bengal: [
    "Alipurduar","Bankura","Birbhum","Cooch Behar","Dakshin Dinajpur","Darjeeling",
    "Hooghly","Howrah","Jalpaiguri","Jhargram","Kalimpong","Kolkata","Malda",
    "Murshidabad","Nadia","North 24 Parganas","Paschim Bardhaman","Paschim Medinipur",
    "Purba Bardhaman","Purba Medinipur","Purulia","South 24 Parganas","Uttar Dinajpur",
  ],
};

const CATEGORY_COLORS = {
  Vegetables: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  Fruits: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  Cereals: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  Pulses: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Spices: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  Oilseeds: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
};

export default function MarketPricesPage() {
  const [state, setState] = useState("telangana");
  const [district, setDistrict] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [fetchedData, setFetchedData] = useState(null);
  const [selectedIndices, setSelectedIndices] = useState(new Set());
  const [fetchError, setFetchError] = useState(null);

  const firestore = useFirestore();

  async function handleSync() {
    if (!state || !district) {
      toast({
        title: "Selection Required",
        description: "Please select both State and District.",
        variant: "destructive",
      });
      return;
    }

    setIsFetching(true);
    setFetchError(null);
    setFetchedData(null);

    try {
      const result = await fetchMarketPrices({ state, district });
      setFetchedData(result);
      setSelectedIndices(new Set(result.prices.map((_, i) => i)));
      toast({
        title: "✅ Rates Fetched",
        description: `${result.prices.length} crops loaded for ${district}.`,
      });
    } catch (err) {
      console.error(err);
      const msg = err?.message || "Could not fetch market rates.";
      setFetchError(msg);
      toast({
        title: "Fetch Failed",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setIsFetching(false);
    }
  }

  function handleApproveSelected() {
    const toPublish = fetchedData?.prices.filter((_, idx) =>
      selectedIndices.has(idx)
    );
    if (!toPublish || toPublish.length === 0) {
      toast({
        title: "No Selection",
        description: "Select at least one crop to publish.",
        variant: "destructive",
      });
      return;
    }

    setIsPublishing(true);
    toPublish.forEach((item) => {
      addDocumentNonBlocking(collection(firestore, "market_rates"), {
        ...item,
        state,
        district,
        date: new Date().toISOString().split("T")[0],
        last_updated: serverTimestamp(),
      });
    });

    toast({
      title: "🚀 Published",
      description: `${toPublish.length} items pushed to Firestore market_rates.`,
    });
    setFetchedData(null);
    setSelectedIndices(new Set());
    setIsPublishing(false);
  }

  const toggleSelect = (idx) => {
    const next = new Set(selectedIndices);
    if (next.has(idx)) next.delete(idx);
    else next.add(idx);
    setSelectedIndices(next);
  };

  const toggleAll = () => {
    if (selectedIndices.size === fetchedData?.prices.length) {
      setSelectedIndices(new Set());
    } else {
      setSelectedIndices(new Set(fetchedData.prices.map((_, i) => i)));
    }
  };

  const stateLabel =
    STATES.find((s) => s.value === state)?.label ?? state;

  return (
    <main className="p-6 lg:p-10 space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">
            Market Intelligence
          </h2>
          <p className="text-sm text-slate-500 dark:text-muted-foreground">
            Live edible crop mandi rates — real data from <strong>AGMARKNET / data.gov.in</strong>. No AI involved.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* State */}
          <div className="flex items-center gap-2 bg-white dark:bg-card px-3 py-1.5 rounded-tr-xl rounded-bl-xl border dark:border-border shadow-sm">
            <MapPin className="h-4 w-4 text-primary shrink-0" />
            <Select
              value={state}
              onValueChange={(val) => {
                setState(val);
                setDistrict("");
                setFetchedData(null);
                setFetchError(null);
              }}
            >
              <SelectTrigger className="w-[170px] border-none shadow-none focus:ring-0 text-xs font-bold bg-transparent">
                <SelectValue placeholder="Select State" />
              </SelectTrigger>
              <SelectContent className="bg-card dark:border-border rounded-tr-xl rounded-bl-xl max-h-64">
                {STATES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* District */}
          <div className="flex items-center gap-2 bg-white dark:bg-card px-3 py-1.5 rounded-tr-xl rounded-bl-xl border dark:border-border shadow-sm">
            <MapPin className="h-4 w-4 text-slate-400 dark:text-muted-foreground shrink-0" />
            <Select value={district} onValueChange={(val) => { setDistrict(val); setFetchedData(null); setFetchError(null); }}>
              <SelectTrigger className="w-[190px] border-none shadow-none focus:ring-0 text-xs font-bold bg-transparent">
                <SelectValue placeholder="Select District" />
              </SelectTrigger>
              <SelectContent className="bg-card dark:border-border rounded-tr-xl rounded-bl-xl max-h-64">
                {(DISTRICTS_BY_STATE[state] || []).map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleSync}
            disabled={isFetching || isPublishing || !district}
            className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none bg-primary hover:bg-primary/90 px-8 h-10 font-bold transition-all active:scale-95 shadow-lg gap-2"
          >
            {isFetching ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {isFetching ? "Fetching…" : "Fetch Rates"}
          </Button>
        </div>
      </div>

      {/* Status banner */}
      {district && !fetchedData && !isFetching && !fetchError && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 text-sm font-medium">
          <Database className="h-4 w-4 shrink-0" />
          Ready to fetch live mandi rates for <strong>&nbsp;{district}, {stateLabel}</strong>. Click &ldquo;Fetch Rates&rdquo;.
        </div>
      )}

      {/* Error banner */}
      {fetchError && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold mb-1">Failed to fetch rates</p>
            <p className="text-xs opacity-80">{fetchError}</p>
          </div>
        </div>
      )}

      {/* Table */}
      <Card className="border-none dark:border dark:border-border shadow-sm overflow-hidden bg-white dark:bg-card rounded-tr-2xl rounded-bl-2xl rounded-tl-none rounded-br-none">
        <CardHeader className="bg-slate-50/50 dark:bg-muted px-6 py-4 border-b dark:border-border">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg font-bold text-slate-900 dark:text-foreground">
                {fetchedData
                  ? `${district}, ${stateLabel} — ${fetchedData.prices.length} Crops`
                  : "Live Pricing Table"}
              </CardTitle>
              {fetchedData && (
                <div className="flex items-center gap-1 text-[10px] font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full">
                  <Wifi className="h-3 w-3" />
                  LIVE DATA
                </div>
              )}
            </div>
            {fetchedData && (
              <Button
                onClick={handleApproveSelected}
                disabled={isPublishing || selectedIndices.size === 0}
                className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none bg-green-600 hover:bg-green-700 px-6 h-10 gap-2 text-xs font-bold shadow-md transition-all active:scale-95"
              >
                {isPublishing ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Send className="h-3 w-3" />
                )}
                Publish ({selectedIndices.size})
              </Button>
            )}
          </div>
          {fetchedData && (
            <p className="text-[11px] text-slate-400 dark:text-muted-foreground mt-1">
              Last updated: {fetchedData.lastUpdated} · Source: data.gov.in AGMARKNET · {fetchedData.total} crops
            </p>
          )}
          {fetchedData?.isFallback && (
            <p className="text-[11px] text-yellow-600 dark:text-yellow-400 mt-1 font-semibold">
              ⚠️ {fetchedData.note}
            </p>
          )}
        </CardHeader>

        <CardContent className="p-0">
          {isFetching ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4 text-slate-400 dark:text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <div className="text-center">
                <p className="text-sm font-bold">Fetching live mandi rates…</p>
                <p className="text-xs mt-1">Querying Agmarknet &amp; e-NAM for {district}, {stateLabel}</p>
              </div>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50 dark:bg-muted">
                <TableRow className="dark:border-border">
                  {fetchedData && (
                    <TableHead className="w-[50px] px-6">
                      <Checkbox
                        checked={
                          fetchedData &&
                          selectedIndices.size === fetchedData.prices.length
                        }
                        onCheckedChange={toggleAll}
                        className="dark:border-border"
                      />
                    </TableHead>
                  )}
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground px-6">
                    Crop
                  </TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                    Category
                  </TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                    Market / Mandi
                  </TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                    Min – Max / KG
                  </TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                    Modal / KG
                  </TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                    Arrival Date
                  </TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!fetchedData ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-64 text-center text-slate-400 dark:text-muted-foreground"
                    >
                      <div className="flex flex-col items-center gap-3">
                        <TrendingUp className="h-10 w-10 opacity-20" />
                        <div>
                          <p className="font-bold text-sm">No data loaded</p>
                          <p className="text-xs mt-1">
                            Select a State &amp; District, then click &ldquo;Fetch Rates&rdquo;
                          </p>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  fetchedData.prices.map((item, idx) => (
                    <TableRow
                      key={idx}
                      className="hover:bg-slate-50 dark:hover:bg-accent transition-colors border-b dark:border-border last:border-0"
                    >
                      <TableCell className="px-6">
                        <Checkbox
                          checked={selectedIndices.has(idx)}
                          onCheckedChange={() => toggleSelect(idx)}
                          className="dark:border-border"
                        />
                      </TableCell>
                      <TableCell>
                        <div className="font-bold text-slate-800 dark:text-foreground">
                          {item.crop_name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                            CATEGORY_COLORS[item.category] ??
                            "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {item.category}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500 dark:text-muted-foreground max-w-[160px]">
                        {item.sourceMarket}
                      </TableCell>
                      <TableCell className="text-sm font-mono text-slate-600 dark:text-slate-300">
                        ₹{item.min_price_per_kg.toFixed(2)} – ₹{item.max_price_per_kg.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-primary/10 text-primary border-none font-bold rounded-tr-md rounded-bl-md rounded-tl-none rounded-br-none shadow-sm text-xs">
                          ₹{item.modal_price_per_kg.toFixed(2)}/kg
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500 dark:text-muted-foreground">
                        {item.arrivalDate || "—"}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.status === "Live"
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                          }`}
                        >
                          {item.status === "Live" && (
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500 inline-block" />
                          )}
                          {item.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  );
}