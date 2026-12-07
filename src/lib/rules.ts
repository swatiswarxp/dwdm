import type { AssociationRule, FrequentItemset } from "@/types/retail";

export const key = (items: string[]) => [...items].sort().join("|");

function subsets(items: string[]): string[][] {
  const out: string[][] = [];
  for (let m = 1; m < (1 << items.length) - 1; m++) out.push(items.filter((_, i) => m & (1 << i)));
  return out;
}

export function generateRules(itemsets: FrequentItemset[], minConfidence: number): AssociationRule[] {
  const sup = new Map(itemsets.map((s) => [key(s.items), s.support]));
  const rules: AssociationRule[] = [];
  for (const s of itemsets) {
    if (s.items.length < 2) continue;
    for (const a of subsets(s.items)) {
      const c = s.items.filter((x) => !a.includes(x));
      const sa = sup.get(key(a)), sc = sup.get(key(c));
      if (!sa || !sc) continue;
      const confidence = s.support / sa;
      if (confidence < minConfidence) continue;
      rules.push({ antecedent: a, consequent: c, support: s.support, confidence, lift: confidence / sc, conviction: confidence >= 1 ? Infinity : (1 - sc) / (1 - confidence) });
    }
  }
  return rules.sort((x, y) => y.lift - x.lift);
}
