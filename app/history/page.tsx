"use client";

import { useEffect, useState } from "react";

type HistoryEntry = {
  ts: string;
  request: { invert: string; fileName: string; preview?: string };
  response: unknown;
  ok: boolean;
  status: number;
};

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("history") || "[]");
    setItems(data);
  }, []);

  const clear = () => {
    localStorage.removeItem("history");
    setItems([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Log</h2>
        <button
          onClick={clear}
          className="rounded-md bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-500 transition-colors"
        >
          Borrar Log
        </button>
      </div>

      {items.length === 0 && (
        <p className="text-sm text-neutral-400">Sin registros.</p>
      )}

      <ul className="space-y-4">
        {items.map((it, idx) => (
          <li
            key={idx}
            className="rounded-xl border border-neutral-800 bg-neutral-900 p-4"
          >
            <div className="flex items-start gap-4">
              {/* Miniatura */}
              <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-2">
                {it.request.preview ? (
                  <img
                    src={it.request.preview}
                    alt={it.request.fileName}
                    style={{ width: 56, height: 56, imageRendering: "pixelated" }}
                  />
                ) : (
                  <div
                    className="grid place-items-center text-neutral-500"
                    style={{ width: 56, height: 56 }}
                  >
                    28×28
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-1">
                <div className="text-xs text-neutral-400">
                  {new Date(it.ts).toLocaleString()}
                </div>
                <div className="text-sm">
                  invert: <b>{it.request.invert}</b> — archivo:{" "}
                  <b className="break-all">{it.request.fileName}</b>
                </div>
                <div className="text-xs text-neutral-400">
                  status: {it.status} ({it.ok ? "ok" : "error"})
                </div>
              </div>
            </div>

            <pre className="mt-3 max-h-64 overflow-auto rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-xs text-neutral-200">
              {JSON.stringify(it.response, null, 2)}
            </pre>
          </li>
        ))}
      </ul>
    </div>
  );
}