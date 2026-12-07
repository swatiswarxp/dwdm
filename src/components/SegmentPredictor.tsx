import { useState } from "react";
import { useRetail } from "@/context/RetailContext";
import { Panel } from "@/components/Layout";
import { predict } from "@/lib/classifier";
import { actionFor } from "@/lib/segments";

export function SegmentPredictor() {
  const { classifier } = useRetail();
  const [recency, setRecency] = useState("30");
  const [frequency, setFrequency] = useState("5");
  const [monetary, setMonetary] = useState("30000");
  const result = predict(classifier.model, { recency: +recency, frequency: +frequency, monetary: +monetary });
  const box = "mt-1 w-full rounded-md border border-input bg-card px-2 py-1.5 font-mono text-sm";
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-3">
      <Panel title="Classifier accuracy (k-NN, 80/20 split)">
        <div className="font-mono text-3xl font-semibold">{(classifier.accuracy * 100).toFixed(1)}%</div>
        <p className="mt-1 text-xs text-muted-foreground">
          Trained on {classifier.trainSize} customers, tested on {classifier.testSize} customers it has never seen.
        </p>
        <table className="mt-3 w-full text-xs">
          <thead><tr className="text-left text-muted-foreground"><th className="py-1">Segment</th><th className="text-right">Precision</th><th className="text-right">Recall</th></tr></thead>
          <tbody>{classifier.perClass.map((p) => (
            <tr key={p.segment} className="border-t border-border/60">
              <td className="py-1">{p.segment}</td>
              <td className="text-right font-mono">{(p.precision * 100).toFixed(0)}%</td>
              <td className="text-right font-mono">{(p.recall * 100).toFixed(0)}%</td>
            </tr>))}
          </tbody>
        </table>
      </Panel>
      <Panel title="Confusion matrix (rows = actual, columns = predicted)">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead><tr><th></th>{classifier.labels.map((l) => <th key={l} className="px-2 py-1 text-right font-medium text-muted-foreground">{l}</th>)}</tr></thead>
            <tbody>{classifier.matrix.map((row, i) => (
              <tr key={i} className="border-t border-border/60">
                <td className="py-1 pr-2 font-medium">{classifier.labels[i]}</td>
                {row.map((v, j) => <td key={j} className={`px-2 py-1 text-right font-mono ${i === j ? "bg-accent font-semibold" : ""}`}>{v}</td>)}
              </tr>))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">The highlighted diagonal shows correct predictions.</p>
      </Panel>
      <Panel title="Predict a new customer's segment">
        <div className="grid grid-cols-3 gap-2 text-xs">
          <label>Recency (days)<input className={box} type="number" value={recency} onChange={(e) => setRecency(e.target.value)} /></label>
          <label>Frequency<input className={box} type="number" value={frequency} onChange={(e) => setFrequency(e.target.value)} /></label>
          <label>Monetary<input className={box} type="number" value={monetary} onChange={(e) => setMonetary(e.target.value)} /></label>
        </div>
        <div className="mt-4 rounded-md bg-muted/60 p-3 text-sm">
          Predicted segment: <b>{result.segment}</b>
          <div className="mt-1 text-xs text-muted-foreground">
            Votes from the 5 nearest customers: {Object.entries(result.votes).map(([s, v]) => `${s} ${v}`).join(", ")}
          </div>
          <div className="mt-2 text-xs">{actionFor(result.segment)}</div>
        </div>
      </Panel>
    </div>
  );
}
