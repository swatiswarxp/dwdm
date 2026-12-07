export interface CustomerRecord { customer_id: string; recency: number; frequency: number; monetary: number }
export interface SegmentedCustomer extends CustomerRecord { cluster: number; segment: string; z: [number, number, number] }
export interface ClusterSummary { cluster: number; segment: string; size: number; avgRecency: number; avgFrequency: number; avgMonetary: number; revenue: number }
export interface KMeansResult {
  k: number; customers: SegmentedCustomer[]; clusters: ClusterSummary[]; wcss: number;
  iterations: number; converged: boolean; ms: number; trace: { iteration: number; shift: number; wcss: number }[];
}
export interface TransactionRecord { transaction_id: string; items: string[] }
export interface FrequentItemset { items: string[]; count: number; support: number }
export interface AssociationRule { antecedent: string[]; consequent: string[]; support: number; confidence: number; lift: number; conviction: number }
export interface MiningResult {
  algorithm: "fpgrowth" | "apriori"; itemsets: FrequentItemset[]; ms: number;
  trace: Record<string, number | string>;
}
export type DatasetSource = "generated" | "mini" | "uploaded";
