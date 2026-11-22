"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

const operations = [
  { path: "add", label: "Add", symbol: "+", color: "bg-blue-600" },
  { path: "subtract", label: "Subtract", symbol: "-", color: "bg-red-600" },
  { path: "multiply", label: "Multiply", symbol: "×", color: "bg-green-700" },
  { path: "divide", label: "Divide", symbol: "÷", color: "bg-amber-600" },
];

export default function QueryParameters() {
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");

  return (
    <section className="py-4">
      <h3 className="mb-5 text-xl font-bold">Query Parameters</h3>
      <div className="mb-4 flex flex-wrap gap-2">
        <input
          aria-label="First number"
          type="number"
          value={a}
          onChange={(event) => setA(event.target.value)}
          className="w-44 rounded border border-gray-300 px-2 py-1"
        />
        <input
          aria-label="Second number"
          type="number"
          value={b}
          onChange={(event) => setB(event.target.value)}
          className="w-44 rounded border border-gray-300 px-2 py-1"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {operations.map(({ path, label, symbol, color }) => (
          <a
            key={path}
            id={`wd-query-parameter-${path}`}
            href={HTTP_SERVER && a && b ? `${HTTP_SERVER}/lab5/calculator?${new URLSearchParams({ operation: path, a, b })}` : undefined}
            className={`rounded px-3 py-2 text-white underline ${color}`}
          >
            {label} {a} {symbol} {b}
          </a>
        ))}
      </div>
      <hr className="mt-2 border-gray-300" />
    </section>
  );
}
