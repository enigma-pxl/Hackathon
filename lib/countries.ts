import type { Lang } from "./types";

// ISO 3166-1 alpha-2 codes (Lithuania excluded: it's the home country).
export const COUNTRY_CODES = [
  "AD","AE","AF","AG","AL","AM","AO","AR","AT","AU","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ",
  "BN","BO","BR","BS","BT","BW","BY","BZ","CA","CD","CF","CG","CH","CI","CL","CM","CN","CO","CR","CU",
  "CV","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","ER","ES","ET","FI","FJ","FM","FR","GA",
  "GB","GD","GE","GH","GM","GN","GQ","GR","GT","GW","GY","HK","HN","HR","HT","HU","ID","IE","IL","IN",
  "IQ","IR","IS","IT","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KZ","LA","LB","LC",
  "LI","LK","LR","LS","LU","LV","LY","MA","MC","MD","ME","MG","MH","MK","ML","MM","MN","MO","MR","MT",
  "MU","MV","MW","MX","MY","MZ","NA","NE","NG","NI","NL","NO","NP","NR","NZ","OM","PA","PE","PG","PH",
  "PK","PL","PS","PT","PW","PY","QA","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SI","SK","SL",
  "SM","SN","SO","SR","SS","ST","SV","SY","SZ","TD","TG","TH","TJ","TL","TM","TN","TO","TR","TT","TV",
  "TW","TZ","UA","UG","US","UY","UZ","VA","VC","VE","VN","VU","WS","XK","YE","ZA","ZM","ZW",
];

// Shown first in the picker: the usual destinations for Lithuanian companies.
export const POPULAR = ["DE", "PL", "LV", "EE", "NL", "GB", "US", "SE", "FI", "AE"];

const cache: Partial<Record<Lang, Intl.DisplayNames>> = {};

export function countryName(code: string, lang: Lang = "en"): string {
  if (!code) return "";
  if (code === "XK") return lang === "lt" ? "Kosovas" : "Kosovo";
  try {
    cache[lang] ??= new Intl.DisplayNames([lang], { type: "region" });
    return cache[lang]!.of(code.toUpperCase()) || code;
  } catch {
    return code;
  }
}

export function isValidCountry(code: string): boolean {
  return COUNTRY_CODES.includes(code?.toUpperCase());
}
