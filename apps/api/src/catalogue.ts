export interface StockProfile {
  symbol: string;
  name: string;
  /** Yesterday's close in USD: the baseline for day change. */
  previousClose: number;
  sector: string;
  /** Market cap in USD billions. */
  marketCap: number;
  pe: number;
  /** Average daily volume in millions of shares. */
  volume: number;
  description: string;
}

// Fictional numbers for a simulated market: real company names, invented figures.
export const catalogue: StockProfile[] = [
  { symbol: "AAPL", name: "Apple Inc.", previousClose: 189.84, sector: "Technology", marketCap: 2950, pe: 30.1, volume: 58, description: "Designs consumer devices, software and services, led by the iPhone, Mac and App Store ecosystem." },
  { symbol: "MSFT", name: "Microsoft Corporation", previousClose: 415.32, sector: "Technology", marketCap: 3080, pe: 36.4, volume: 22, description: "Builds productivity software, cloud infrastructure through Azure, and the Windows operating system." },
  { symbol: "GOOGL", name: "Alphabet Inc.", previousClose: 171.2, sector: "Communication Services", marketCap: 2120, pe: 25.8, volume: 24, description: "Parent of Google: search, advertising, YouTube, Android and a growing cloud business." },
  { symbol: "AMZN", name: "Amazon.com, Inc.", previousClose: 182.75, sector: "Consumer Discretionary", marketCap: 1900, pe: 60.2, volume: 41, description: "Online retail marketplace and the world's largest cloud provider through AWS." },
  { symbol: "NVDA", name: "NVIDIA Corporation", previousClose: 121.4, sector: "Technology", marketCap: 2990, pe: 68.9, volume: 310, description: "Makes the graphics processors that power gaming, data centres and AI training." },
  { symbol: "TSLA", name: "Tesla, Inc.", previousClose: 248.5, sector: "Consumer Discretionary", marketCap: 790, pe: 71.3, volume: 96, description: "Electric vehicles, battery storage and solar, plus driver-assistance software." },
  { symbol: "META", name: "Meta Platforms, Inc.", previousClose: 502.1, sector: "Communication Services", marketCap: 1280, pe: 27.6, volume: 14, description: "Operates Facebook, Instagram and WhatsApp, funded mainly by advertising." },
  { symbol: "NFLX", name: "Netflix, Inc.", previousClose: 628.9, sector: "Communication Services", marketCap: 270, pe: 44.2, volume: 3.4, description: "Subscription streaming service for films and series, with a growing ad-supported tier." },
  { symbol: "AMD", name: "Advanced Micro Devices", previousClose: 158.6, sector: "Technology", marketCap: 256, pe: 214.5, volume: 52, description: "Designs processors and graphics chips for PCs, game consoles and data centres." },
  { symbol: "INTC", name: "Intel Corporation", previousClose: 31.45, sector: "Technology", marketCap: 134, pe: 19.8, volume: 47, description: "Long-standing maker of PC and server processors, now also manufacturing chips for others." },
  { symbol: "ORCL", name: "Oracle Corporation", previousClose: 138.2, sector: "Technology", marketCap: 380, pe: 33.7, volume: 8.1, description: "Enterprise databases, business applications and cloud infrastructure." },
  { symbol: "CRM", name: "Salesforce, Inc.", previousClose: 262.8, sector: "Technology", marketCap: 254, pe: 47.9, volume: 5.3, description: "Cloud customer-relationship software used by sales, service and marketing teams." },
  { symbol: "ADBE", name: "Adobe Inc.", previousClose: 478.15, sector: "Technology", marketCap: 215, pe: 43.1, volume: 2.9, description: "Creative and document software including Photoshop, Illustrator and Acrobat." },
  { symbol: "DIS", name: "The Walt Disney Company", previousClose: 101.3, sector: "Communication Services", marketCap: 186, pe: 73.4, volume: 9.7, description: "Film and television studios, streaming, theme parks and consumer products." },
  { symbol: "NKE", name: "NIKE, Inc.", previousClose: 94.6, sector: "Consumer Discretionary", marketCap: 140, pe: 28.9, volume: 8.8, description: "Designs and sells athletic footwear, apparel and equipment worldwide." },
  { symbol: "KO", name: "The Coca-Cola Company", previousClose: 62.7, sector: "Consumer Staples", marketCap: 270, pe: 25.2, volume: 12.4, description: "Global beverage company selling Coca-Cola and more than 200 other brands." },
  { symbol: "PEP", name: "PepsiCo, Inc.", previousClose: 168.9, sector: "Consumer Staples", marketCap: 232, pe: 24.7, volume: 5.1, description: "Snacks and beverages, including Pepsi, Lay's and Quaker." },
  { symbol: "JPM", name: "JPMorgan Chase & Co.", previousClose: 198.4, sector: "Financials", marketCap: 570, pe: 12.3, volume: 8.5, description: "The largest US bank by assets, spanning consumer, investment and commercial banking." },
  { symbol: "V", name: "Visa Inc.", previousClose: 274.6, sector: "Financials", marketCap: 560, pe: 30.5, volume: 6.2, description: "Operates the card payments network that connects banks, merchants and cardholders." },
  { symbol: "WMT", name: "Walmart Inc.", previousClose: 68.35, sector: "Consumer Staples", marketCap: 551, pe: 29.8, volume: 17.6, description: "The world's largest retailer by revenue, with grocery, general merchandise and e-commerce." },
];
