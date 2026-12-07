// Shared types. Only ADD fields here — never rename or delete ones others may use.

/** One row of the stock ticker (GET /api/stocks). */
export type Quote = {
  symbol: string; // Yahoo symbol, e.g. "AAPL", "^GSPC", "BTC-USD"
  label: string; // display name, e.g. "S&P 500"
  price: number;
  change: number; // vs previous close
  changePercent: number;
  spark: number[]; // today's intraday closes, for the sparkline
};

export type StocksResponse = {
  quotes: Quote[];
  updatedAt: string; // ISO time the server fetched the data
};

/** One headline in the news flow (GET /api/news). */
export type NewsItem = {
  title: string;
  link: string;
  description: string;
  publishedAt: string | null; // ISO time
  thumbnail: string | null;
};

export type NewsResponse = {
  feed: string; // "world" | "business" | "technology"
  source: string; // e.g. "BBC News"
  items: NewsItem[];
};

/** Tomorrow's forecast for one city (GET /api/weather). */
export type WeatherForecast = {
  city: string;
  date: string; // YYYY-MM-DD, local to the city
  tempMax: number; // °C
  tempMin: number; // °C
  condition: string; // e.g. "Light snow"
  kind: WeatherKind; // drives the icon and the animated background
  precipitationMm: number;
  precipitationChance: number | null; // %, when the source gives one
  windKmh: number;
  source: string; // which API answered
};

export type WeatherKind =
  | "clear"
  | "partly"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "sleet"
  | "snow"
  | "thunder";
