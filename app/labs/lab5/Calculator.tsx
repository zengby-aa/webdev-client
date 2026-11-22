"use client";

import { useRef, useState } from "react";

const symbols = { add: "+", subtract: "-", multiply: "×", divide: "÷" };
const fieldClass = "rounded border border-gray-300 px-2 py-1";
type Operation = keyof typeof symbols;

export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [operation, setOperation] = useState<Operation>("add");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const requestVersion = useRef(0);

  const clearOutput = () => {
    requestVersion.current += 1;
    setResult("");
    setError("");
  };

  const calculate = async (nextOperation: Operation) => {
    clearOutput();
    if (a === "" || b === "") return;
    const version = requestVersion.current;
    try {
      const params = new URLSearchParams({ a, b, operation: nextOperation });
      const response = await fetch(`/api/lab5/calculator?${params}`);
      const data = await response.json();
      if (version !== requestVersion.current) return;
      if (!response.ok) {
        setError(data.error ?? `HTTP ${response.status}`);
        return;
      }
      setResult(`${data.a} ${symbols[nextOperation]} ${data.b} = ${data.result}`);
    } catch {
      if (version === requestVersion.current) setError("Unable to calculate.");
    }
  };

  return (
    <section id="wd-next-calculator" className="space-y-3 py-4">
      <h3 className="text-xl font-bold">Calculator (Next.js Web API)</h3>
      <form className="space-y-2" onSubmit={(event) => {
        event.preventDefault();
        void calculate(operation);
      }}>
        <label className="flex items-center gap-2">
          A:
          <input type="number" step="any" placeholder="A" value={a} className={fieldClass}
            onChange={(event) => { setA(event.target.value); clearOutput(); }} />
        </label>
        <label className="flex items-center gap-2">
          B:
          <input type="number" step="any" placeholder="B" value={b} className={fieldClass}
            onChange={(event) => { setB(event.target.value); clearOutput(); }} />
        </label>
        <label className="flex items-center gap-2">
          Operation:
          <select value={operation} className={fieldClass} onChange={(event) => {
            const nextOperation = event.target.value as Operation;
            setOperation(nextOperation);
            void calculate(nextOperation);
          }}>
            {Object.entries(symbols).map(([value, symbol]) => (
              <option key={value} value={value}>{symbol}</option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={a === "" || b === ""}
          className="rounded bg-blue-600 px-3 py-2 text-white disabled:opacity-50">
          Calculate
        </button>
      </form>
      {result && <output className="block">Result: {result}</output>}
      {error && <p role="alert" className="text-red-800">{error}</p>}
      <hr />
    </section>
  );
}
