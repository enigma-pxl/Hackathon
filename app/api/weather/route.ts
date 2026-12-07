import { connection } from "next/server";
import type { WeatherForecast, WeatherKind } from "@/lib/types";

// Tomorrow's weather in Vilnius. Open-Meteo first (no key); MET Norway as a
// backup, because Open-Meteo rate-limits busy shared IPs.
const CITY = { name: "Vilnius", lat: 54.6872, lon: 25.2797, tz: "Europe/Vilnius" };

/** YYYY-MM-DD of `date` in the given time zone. */
function localDate(date: Date, tz: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function localHour(date: Date, tz: string): number {
  return Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", hourCycle: "h23" }).format(date),
  );
}

function tomorrowIn(tz: string): string {
  const [y, m, d] = localDate(new Date(), tz).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

// WMO weather codes, as used by Open-Meteo.
function fromWmo(code: number): { condition: string; kind: WeatherKind } {
  if (code === 0) return { condition: "Clear sky", kind: "clear" };
  if (code === 1) return { condition: "Mainly clear", kind: "clear" };
  if (code === 2) return { condition: "Partly cloudy", kind: "partly" };
  if (code === 3) return { condition: "Overcast", kind: "cloudy" };
  if (code === 45 || code === 48) return { condition: "Fog", kind: "fog" };
  if (code >= 51 && code <= 55) return { condition: "Drizzle", kind: "drizzle" };
  if (code === 56 || code === 57) return { condition: "Freezing drizzle", kind: "sleet" };
  if (code === 61) return { condition: "Light rain", kind: "rain" };
  if (code === 63) return { condition: "Rain", kind: "rain" };
  if (code === 65) return { condition: "Heavy rain", kind: "rain" };
  if (code === 66 || code === 67) return { condition: "Freezing rain", kind: "sleet" };
  if (code === 71) return { condition: "Light snow", kind: "snow" };
  if (code === 73) return { condition: "Snow", kind: "snow" };
  if (code === 75) return { condition: "Heavy snow", kind: "snow" };
  if (code === 77) return { condition: "Snow grains", kind: "snow" };
  if (code >= 80 && code <= 82) return { condition: "Rain showers", kind: "rain" };
  if (code === 85 || code === 86) return { condition: "Snow showers", kind: "snow" };
  if (code >= 95) return { condition: "Thunderstorm", kind: "thunder" };
  return { condition: "Cloudy", kind: "cloudy" };
}

// MET Norway symbol codes, e.g. "lightsnowshowers_day", "rainandthunder".
function fromMet(symbol: string): { condition: string; kind: WeatherKind } {
  const base = symbol.replace(/_(day|night|polartwilight)$/, "");
  const simple: Record<string, { condition: string; kind: WeatherKind }> = {
    clearsky: { condition: "Clear sky", kind: "clear" },
    fair: { condition: "Fair", kind: "partly" },
    partlycloudy: { condition: "Partly cloudy", kind: "partly" },
    cloudy: { condition: "Cloudy", kind: "cloudy" },
    fog: { condition: "Fog", kind: "fog" },
  };
  if (simple[base]) return simple[base];

  const m = base.match(/^(light|heavy)?s?(rain|sleet|snow)(showers)?(andthunder)?$/);
  if (!m) return { condition: "Cloudy", kind: "cloudy" };
  const [, intensity, what, showers, thunder] = m;
  const words = [intensity, what, showers].filter(Boolean).join(" ");
  return {
    condition: words[0].toUpperCase() + words.slice(1) + (thunder ? " & thunder" : ""),
    kind: thunder ? "thunder" : (what as WeatherKind),
  };
}

async function fromOpenMeteo(day: string): Promise<WeatherForecast> {
  const params = new URLSearchParams({
    latitude: String(CITY.lat),
    longitude: String(CITY.lon),
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max",
    timezone: CITY.tz,
    forecast_days: "3",
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Open-Meteo answered ${res.status}`);
  const { daily } = await res.json();
  const i = daily.time.indexOf(day);
  if (i < 0) throw new Error("Open-Meteo has no row for tomorrow");

  return {
    city: CITY.name,
    date: day,
    tempMax: daily.temperature_2m_max[i],
    tempMin: daily.temperature_2m_min[i],
    ...fromWmo(daily.weather_code[i]),
    precipitationMm: daily.precipitation_sum[i] ?? 0,
    precipitationChance: daily.precipitation_probability_max[i] ?? null,
    windKmh: daily.wind_speed_10m_max[i],
    source: "Open-Meteo",
  };
}

type MetStep = {
  time: string;
  data: {
    instant: { details: { air_temperature: number; wind_speed: number } };
    next_1_hours?: { summary: { symbol_code: string }; details: { precipitation_amount?: number } };
    next_6_hours?: { summary: { symbol_code: string } };
    next_12_hours?: { summary: { symbol_code: string } };
  };
};

async function fromMetNorway(day: string): Promise<WeatherForecast> {
  const res = await fetch(
    `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${CITY.lat}&lon=${CITY.lon}`,
    {
      // MET Norway asks every client to identify itself.
      headers: { "User-Agent": "hackathon-weather-widget/1.0" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!res.ok) throw new Error(`MET Norway answered ${res.status}`);
  const json = await res.json();
  const steps = (json.properties.timeseries as MetStep[]).filter(
    (s) => localDate(new Date(s.time), CITY.tz) === day,
  );
  if (!steps.length) throw new Error("MET Norway has no steps for tomorrow");

  const temps = steps.map((s) => s.data.instant.details.air_temperature);
  const winds = steps.map((s) => s.data.instant.details.wind_speed);
  const precip = steps.reduce((sum, s) => sum + (s.data.next_1_hours?.details.precipitation_amount ?? 0), 0);
  // Describe the day by the forecast around midday.
  const noon = steps.reduce((best, s) =>
    Math.abs(localHour(new Date(s.time), CITY.tz) - 12) <
    Math.abs(localHour(new Date(best.time), CITY.tz) - 12)
      ? s
      : best,
  );
  const symbol =
    noon.data.next_6_hours?.summary.symbol_code ??
    noon.data.next_12_hours?.summary.symbol_code ??
    noon.data.next_1_hours?.summary.symbol_code ??
    "cloudy";

  return {
    city: CITY.name,
    date: day,
    tempMax: Math.max(...temps),
    tempMin: Math.min(...temps),
    ...fromMet(symbol),
    precipitationMm: Math.round(precip * 10) / 10,
    precipitationChance: null,
    windKmh: Math.max(...winds) * 3.6,
    source: "MET Norway",
  };
}

export async function GET() {
  await connection();
  const day = tomorrowIn(CITY.tz);

  for (const source of [fromOpenMeteo, fromMetNorway]) {
    try {
      const forecast = await source(day);
      return Response.json(forecast, {
        headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" },
      });
    } catch (err) {
      console.error("weather:", err);
    }
  }
  return Response.json({ error: "Weather unavailable" }, { status: 502 });
}
