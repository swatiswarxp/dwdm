import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { AssociationRule, CustomerRecord, DatasetSource, KMeansResult, MiningResult, TransactionRecord } from "@/types/retail";
import { generateCustomers, generateTransactions, MINI_CUSTOMERS, MINI_TRANSACTIONS } from "@/lib/data";
import { elbow, runKMeans, silhouetteScores } from "@/lib/kmeans";
import { fpGrowth } from "@/lib/fpgrowth";
import { apriori } from "@/lib/apriori";
import { generateRules } from "@/lib/rules";
import { evaluate } from "@/lib/classifier";

export type Algo = "fpgrowth" | "apriori" | "compare";
interface Ctx {
  customers: CustomerRecord[]; transactions: TransactionRecord[]; customerSource: DatasetSource; transactionSource: DatasetSource;
  setCustomers: (d: CustomerRecord[], s: DatasetSource) => void; setTransactions: (d: TransactionRecord[], s: DatasetSource) => void;
  loadMini: () => void; reset: () => void;
  k: number; setK: (k: number) => void; minSupport: number; setMinSupport: (v: number) => void; minConfidence: number; setMinConfidence: (v: number) => void;
  algo: Algo; setAlgo: (a: Algo) => void;
  kmeans: KMeansResult; elbowData: { k: number; wcss: number }[]; silhouetteData: { k: number; silhouette: number }[]; classifier: ReturnType<typeof evaluate>; mining: MiningResult; comparison: MiningResult | null; rules: AssociationRule[];
}
const RetailContext = createContext<Ctx | null>(null);
const GEN_C = generateCustomers(); const GEN_T = generateTransactions();

export function RetailProvider({ children }: { children: ReactNode }) {
  const [customers, setC] = useState(GEN_C); const [customerSource, setCS] = useState<DatasetSource>("generated");
  const [transactions, setT] = useState(GEN_T); const [transactionSource, setTS] = useState<DatasetSource>("generated");
  const [k, setK] = useState(4); const [minSupport, setMinSupport] = useState(0.03); const [minConfidence, setMinConfidence] = useState(0.4);
  const [algo, setAlgo] = useState<Algo>("fpgrowth");
  const kmeans = useMemo(() => runKMeans(customers, k), [customers, k]);
  const elbowData = useMemo(() => elbow(customers), [customers]);
  const silhouetteData = useMemo(() => silhouetteScores(customers), [customers]);
  const classifier = useMemo(() => evaluate(kmeans.customers), [kmeans]);
  const mining = useMemo(() => (algo === "apriori" ? apriori : fpGrowth)(transactions, minSupport), [transactions, minSupport, algo]);
  const comparison = useMemo(() => (algo === "compare" ? apriori(transactions, minSupport) : null), [transactions, minSupport, algo]);
  const rules = useMemo(() => generateRules(mining.itemsets, minConfidence), [mining, minConfidence]);
  const value: Ctx = {
    customers, transactions, customerSource, transactionSource,
    setCustomers: (d, s) => { setC(d); setCS(s); }, setTransactions: (d, s) => { setT(d); setTS(s); },
    loadMini: () => { setC(MINI_CUSTOMERS); setCS("mini"); setT(MINI_TRANSACTIONS); setTS("mini"); setK(3); setMinSupport(0.2); },
    reset: () => { setC(GEN_C); setCS("generated"); setT(GEN_T); setTS("generated"); setK(4); setMinSupport(0.03); setMinConfidence(0.4); },
    k, setK, minSupport, setMinSupport, minConfidence, setMinConfidence, algo, setAlgo, kmeans, elbowData, silhouetteData, classifier, mining, comparison, rules,
  };
  return <RetailContext.Provider value={value}>{children}</RetailContext.Provider>;
}

export function useRetail() {
  const c = useContext(RetailContext);
  if (!c) throw new Error("useRetail must be used inside RetailProvider");
  return c;
}
