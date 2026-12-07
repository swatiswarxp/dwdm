import type { SegmentedCustomer } from "@/types/retail";
import { mulberry32 } from "./data";

// A customer described by the three RFM numbers
type Row = { recency: number; frequency: number; monetary: number };
const COLS = ["recency", "frequency", "monetary"] as const;

// Scaler = the mean and standard deviation of each column (learned from TRAINING data only)
interface Scaler { mean: number[]; sd: number[] }

function fitScaler(rows: Row[]): Scaler {
  const mean = COLS.map((c) => rows.reduce((s, r) => s + r[c], 0) / rows.length);
  const sd = COLS.map((c, i) => Math.sqrt(rows.reduce((s, r) => s + (r[c] - mean[i]!) ** 2, 0) / rows.length) || 1);
  return { mean, sd };
}
const scale = (r: Row, sc: Scaler) => COLS.map((c, i) => (r[c] - sc.mean[i]!) / sc.sd[i]!);

// k-Nearest Neighbours "model" = the scaled training customers and their segment labels
export interface KnnModel { scaler: Scaler; points: number[][]; labels: string[]; k: number }

export function trainKnn(train: SegmentedCustomer[], k = 5): KnnModel {
  const scaler = fitScaler(train);
  return { scaler, points: train.map((c) => scale(c, scaler)), labels: train.map((c) => c.segment), k };
}

/** Predict a segment: find the k most similar training customers and take a majority vote. */
export function predict(model: KnnModel, r: Row): { segment: string; votes: Record<string, number> } {
  const x = scale(r, model.scaler);
  const nearest = model.points
    .map((p, i) => ({ d: p.reduce((s, v, j) => s + (v - x[j]!) ** 2, 0), label: model.labels[i]! }))
    .sort((a, b) => a.d - b.d)
    .slice(0, model.k);
  const votes: Record<string, number> = {};
  nearest.forEach((n) => { votes[n.label] = (votes[n.label] ?? 0) + 1; });
  const segment = Object.entries(votes).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
  return { segment, votes };
}

/** Split into train (80%) and test (20%), train the model, and measure how well it does on the test part. */
export function evaluate(customers: SegmentedCustomer[], k = 5, testShare = 0.2, seed = 1) {
  // 1. shuffle the customers (seeded, so results are repeatable)
  const rand = mulberry32(seed);
  const idx = customers.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  // 2. split
  const nTest = Math.max(1, Math.round(customers.length * testShare));
  const test = idx.slice(0, nTest).map((i) => customers[i]!);
  const train = idx.slice(nTest).map((i) => customers[i]!);
  // 3. train and test
  const model = trainKnn(train, k);
  const labels = [...new Set(customers.map((c) => c.segment))].sort();
  const matrix = labels.map(() => labels.map(() => 0)); // rows = actual, columns = predicted
  let correct = 0;
  for (const c of test) {
    const guess = predict(model, c).segment;
    const a = labels.indexOf(c.segment), b = labels.indexOf(guess);
    matrix[a]![b] = matrix[a]![b]! + 1;
    if (guess === c.segment) correct++;
  }
  // 4. precision and recall for each segment
  const perClass = labels.map((segment, i) => {
    const tp = matrix[i]![i]!;
    const actual = matrix[i]!.reduce((s, v) => s + v, 0);
    const predicted = matrix.reduce((s, row) => s + row[i]!, 0);
    return { segment, precision: predicted ? tp / predicted : 0, recall: actual ? tp / actual : 0, count: actual };
  });
  return { model, labels, matrix, perClass, accuracy: correct / test.length, trainSize: train.length, testSize: test.length };
}
