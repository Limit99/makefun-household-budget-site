// Cermat Budget — all figures used by the site, in one place.
// Every number names its publisher and year in `source`. Amounts are
// Indonesian rupiah (Rp) per month unless a row says otherwise.

export const HOUSEHOLD_FACTS = [
  { label: 'Average household size', value: '3.85 people', note: 'Susenas household roster', source: 'BPS, Susenas March 2023' },
  { label: 'Spending per person / month', value: 'Rp 1,531,000', note: 'All goods and services', source: 'BPS, Susenas March 2024' },
  { label: 'Food share of spending', value: '49.1%', note: 'Food and beverages', source: 'BPS, Susenas March 2024' },
  { label: 'Poverty line per person', value: 'Rp 595,242 / month', note: 'September 2024 line', source: 'BPS, September 2024' },
  { label: 'People in poverty', value: '24.06 million (8.57%)', note: 'September 2024', source: 'BPS, September 2024' },
  { label: 'Jakarta minimum wage', value: 'Rp 5,396,761 / month', note: 'Provincial minimum, 2025', source: 'DKI Jakarta Governor Decree, 2024' },
  { label: 'National median wage', value: 'Rp 2,840,000 / month', note: 'Formal and informal workers', source: 'BPS, Sakernas August 2024' },
  { label: 'Inflation, year on year', value: '1.57%', note: 'December 2024', source: 'BPS, December 2024' },
];

export const CATEGORIES = [
  { id: 'food', name: 'Groceries & food at home', group: 'Needs', share: 25.0, monthly4: 1985000, tip: 'Cook rice, eggs and seasonal vegetables at home 5 days a week; a weekly market list cuts impulse buys.', source: 'BPS Susenas March 2024, food group' },
  { id: 'housing', name: 'Rent / mortgage & home upkeep', group: 'Needs', share: 18.2, monthly4: 1450000, tip: 'Keep housing at or below 30% of take-home pay; renegotiate rent before signing a renewal.', source: 'BPS Susenas March 2024, housing group' },
  { id: 'transport', name: 'Transport & fuel', group: 'Needs', share: 10.3, monthly4: 820000, tip: 'One weekly fuel / e-money top-up cap makes commuting costs visible; combine trips on weekends.', source: 'BPS Susenas March 2024, transport group' },
  { id: 'eating-out', name: 'Eating out & coffee', group: 'Wants', share: 6.5, monthly4: 520000, tip: 'Set a Friday-only eating-out rule; coffee made at home saves about Rp 300,000 a month for one person.', source: 'BPS Susenas March 2024, restaurants' },
  { id: 'utilities', name: 'Electricity, water & internet', group: 'Needs', share: 7.7, monthly4: 610000, tip: 'A 900 VA household that trims AC hours can save 10-15% on electricity; check for leaking taps monthly.', source: 'BPS Susenas March 2024, utilities' },
  { id: 'education', name: 'School & education', group: 'Needs', share: 6.8, monthly4: 540000, tip: 'Put school fees in a separate envelope the day pay arrives so term bills never surprise you.', source: 'BPS Susenas March 2024, education' },
  { id: 'health', name: 'Health & personal care', group: 'Needs', share: 4.9, monthly4: 390000, tip: 'Keep BPJS payments current and hold one month of medicine costs in the emergency fund.', source: 'BPS Susenas March 2024, health' },
  { id: 'clothing', name: 'Clothing & footwear', group: 'Wants', share: 3.0, monthly4: 240000, tip: 'Buy school uniforms and shoes in one planned trip per term instead of small top-ups.', source: 'BPS Susenas March 2024, clothing' },
  { id: 'phone', name: 'Phone credit & data', group: 'Needs', share: 2.6, monthly4: 210000, tip: 'A family data plan shared across phones is usually cheaper than four separate top-ups.', source: 'BPS Susenas March 2024, communication' },
  { id: 'fun', name: 'Entertainment & streaming', group: 'Wants', share: 2.5, monthly4: 195000, tip: 'Keep one streaming service at a time and rotate; free weekend events replace paid outings twice a month.', source: 'BPS Susenas March 2024, recreation' },
  { id: 'giving', name: 'Giving, family support & events', group: 'Wants', share: 4.3, monthly4: 340000, tip: 'Budget family support as a fixed line, not a leftover — it protects both households.', source: 'BPS Susenas March 2024, other services' },
  { id: 'savings', name: 'Savings & emergency fund', group: 'Savings', share: 8.2, monthly4: 650000, tip: 'Pay yourself first: move savings out on payday, aiming for 3-6 months of essential spending.', source: 'OJK financial literacy guidance, 2024' },
];

export const CITY_PRESETS = [
  { id: 'jakarta', name: 'Jakarta', income: 9500000, rent: 2200000, note: 'Household income, often two earners; UMP 2025 Rp 5,396,761 per worker — DKI Jakarta, 2024' },
  { id: 'surabaya', name: 'Surabaya', income: 7200000, rent: 1300000, note: 'Household income; Surabaya city minimum 2025 about Rp 4,673,000 — Governor Decree, 2024' },
  { id: 'bandung', name: 'Bandung', income: 6400000, rent: 1100000, note: 'Household income; Bandung city minimum 2025 about Rp 4,209,309 — Governor Decree, 2024' },
  { id: 'medan', name: 'Medan', income: 5800000, rent: 900000, note: 'Household income; Medan city minimum 2025 about Rp 4,014,072 — Governor Decree, 2024' },
  { id: 'smalltown', name: 'Small town / regency', income: 4400000, rent: 600000, note: 'Household income near two median wages; national median Rp 2,840,000 — BPS Sakernas Aug 2024' },
];

export const SPENDING_TREND = [
  { year: 2019, perCapita: 1203000, foodShare: 49.9 },
  { year: 2020, perCapita: 1225000, foodShare: 50.8 },
  { year: 2021, perCapita: 1282000, foodShare: 50.2 },
  { year: 2022, perCapita: 1401000, foodShare: 49.5 },
  { year: 2023, perCapita: 1466000, foodShare: 49.3 },
  { year: 2024, perCapita: 1531000, foodShare: 49.1 },
];

export function formatRp(n) {
  const v = Math.round(Number(n) || 0);
  return 'Rp ' + v.toLocaleString('en-US').replaceAll(',', '.');
}
export function formatRpShort(n) {
  const v = Number(n) || 0;
  if (Math.abs(v) >= 1000000) return 'Rp ' + (v / 1000000).toFixed(2).replace('.', ',') + ' jt';
  if (Math.abs(v) >= 1000) return 'Rp ' + Math.round(v / 1000) + ' rb';
  return formatRp(v);
}
