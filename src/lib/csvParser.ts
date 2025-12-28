export interface CrossSellRecommendation {
  antecedent: string;
  consequent: string;
  support: number;
  confidence: number;
  lift: number;
}

export interface BundleSuggestion {
  bundle: string;
  support: number;
  avgRuleLift: number;
}

export interface CoLocateRecommendation {
  antecedent: string;
  consequent: string;
  support: number;
  confidence: number;
  lift: number;
  coLocateScore: number;
}

export interface PromotionRecommendation {
  antecedent: string;
  consequent: string;
  support: number;
  confidence: number;
  lift: number;
  suggestedDiscountPct: number;
  promoType: string;
}

export async function parseCrossSeLL(): Promise<CrossSellRecommendation[]> {
  const response = await fetch('/data/cross_sell_recommendations.csv');
  const text = await response.text();
  const lines = text.trim().split('\n');
  
  return lines.slice(1).map(line => {
    const parts = parseCSVLine(line);
    return {
      antecedent: parts[0],
      consequent: parts[1],
      support: parseFloat(parts[2]),
      confidence: parseFloat(parts[3]),
      lift: parseFloat(parts[4]),
    };
  });
}

export async function parseBundles(): Promise<BundleSuggestion[]> {
  const response = await fetch('/data/bundle_suggestions.csv');
  const text = await response.text();
  const lines = text.trim().split('\n');
  
  return lines.slice(1).map(line => {
    const parts = parseCSVLine(line);
    return {
      bundle: parts[0],
      support: parseFloat(parts[1]),
      avgRuleLift: parseFloat(parts[2]),
    };
  });
}

export async function parseCoLocate(): Promise<CoLocateRecommendation[]> {
  const response = await fetch('/data/co_locate_recommendations.csv');
  const text = await response.text();
  const lines = text.trim().split('\n');
  
  return lines.slice(1).map(line => {
    const parts = parseCSVLine(line);
    return {
      antecedent: parts[0],
      consequent: parts[1],
      support: parseFloat(parts[2]),
      confidence: parseFloat(parts[3]),
      lift: parseFloat(parts[4]),
      coLocateScore: parseFloat(parts[5]),
    };
  });
}

export async function parsePromotions(): Promise<PromotionRecommendation[]> {
  const response = await fetch('/data/store_layout_promotions.csv');
  const text = await response.text();
  const lines = text.trim().split('\n');
  
  return lines.slice(1).map(line => {
    const parts = parseCSVLine(line);
    return {
      antecedent: parts[0],
      consequent: parts[1],
      support: parseFloat(parts[2]),
      confidence: parseFloat(parts[3]),
      lift: parseFloat(parts[4]),
      suggestedDiscountPct: parseFloat(parts[5]),
      promoType: parts[6],
    };
  });
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  
  return result;
}

export function formatProductName(name: string): string {
  const parts = name.split(' - ');
  if (parts.length > 1) {
    return parts[1].charAt(0).toUpperCase() + parts[1].slice(1);
  }
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function formatCategory(name: string): string {
  const parts = name.split(' - ');
  if (parts.length > 0) {
    return parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
  }
  return name;
}
