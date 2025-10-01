"use client";

import React, { useState } from "react";

type ApiResult = {
  process_time: string;
  prediction: number;
  accuracy: number;
  [k: string]: any;
};

type HistoryEntry = {
  ts: string;
  request: { invert: "true" | "false"; fileName: string; preview?: string };
  response: ApiResult;
  ok: boolean;
  status: number;
};

const ENDPOINT = "http://ec2-54-81-142-28.compute-1.amazonaws.com:8080/predict";

async function checkImage28x28(file: File): Promise<boolean> {
  const img = new Image();
  const url = URL.createObjectURL(file);
  try {
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = rej;
      img.src = url;
    });
    return img.width === 28 && img.height === 28;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function UploadForm() {
  const [image, setImage] = useState<File | null>(null);
  const [invert, setInvert] = useState<"true" | "false">("false");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApiResult | null>(null);
const [preview, setPreview] = useState<string | undefined>(undefined);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!image) return setError("Selecciona una imagen.");
    const okSize = await checkImage28x28(image);
    if (!okSize) return setError("La imagen debe ser 28x28 px.");

    const cacheKey = `${image.name}-${invert}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        const parsed: ApiResult = JSON.parse(cached);
        setResult(parsed);
        return;
      } catch {

      }
    }

    const form = new FormData();
    form.append("invert", invert);
    form.append("image", image);

    setLoading(true);
    try {
      const res = await fetch(ENDPOINT, { method: "POST", body: form });
      const data: ApiResult = await res.json();


      setResult(data);


      const entry: HistoryEntry = {
        ts: new Date().toISOString(),
        request: { invert, fileName: image.name, preview },
        response: data,
        ok: res.ok,
        status: res.status,
      };
      const prev: HistoryEntry[] = JSON.parse(localStorage.getItem("history") || "[]");
      prev.unshift(entry);
      localStorage.setItem("history", JSON.stringify(prev));

      localStorage.setItem(cacheKey, JSON.stringify(data));
    } catch {
      setError("No se pudo completar la petición.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center">
      <form onSubmit={onSubmit} className="w-full max-w-xl">
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900 shadow-2xl shadow-black/30
                transition-transform duration-200 hover:-translate-y-0.5">
          <div className="p-6 sm:p-8 space-y-6">
            <h1 className="text-2xl font-bold tracking-tight text-center">
              Segundo Corte
            </h1>

            <div className="grid sm:grid-cols-2 gap-6 items-start">
              <div className="space-y-2">
                <label className="block text-sm text-neutral-300">Imagen (28x28)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setImage(file);
                    setPreview(file ? URL.createObjectURL(file) : undefined);
                  }}
                  className="block w-full text-sm file:mr-4 file:rounded-lg file:border-0
                             file:bg-neutral-800 file:px-4 file:py-2 file:text-neutral-200
                             hover:file:bg-neutral-700 transition-colors
                             rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2"
                />
              </div>

              <div className="flex flex-col items-center justify-center gap-2">
                <span className="text-xs text-neutral-400">Vista previa</span>
                <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-3">
                  {preview ? (
                    <img
                      src={preview}
                      alt="preview"
                      className="block"
                      style={{ width: 112, height: 112, imageRendering: "pixelated" }}
                    />
                  ) : (
                    <div
                      className="grid place-items-center text-neutral-500"
                      style={{ width: 112, height: 112 }}
                    >
                      28×28
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Select invert */}
            <div className="space-y-2">
              <label className="block text-sm text-neutral-300">Invert</label>
              <select
                value={invert}
                onChange={(e) => setInvert(e.target.value as "true" | "false")}
                className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-600/50"
              >
                <option value="false">Fondo Blanco</option>
                <option value="true">Fondo Negro</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white
                         hover:bg-blue-500 disabled:opacity-60 transition-colors"
            >
              {loading ? "Enviando..." : "Enviar"}
            </button>

            {error && (
              <div className="rounded-lg border border-red-800 bg-red-950/40 p-3 text-sm text-red-300">
                {error}
              </div>
            )}


            {result && (
              <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-4">
                <div className="mb-2 text-sm text-neutral-400">Resultado</div>
                <ul className="space-y-1 text-sm">
                  <li>
                    <span className="text-neutral-400">Tiempo de proceso:</span>{" "}
                    <span className="font-semibold">{result.process_time}</span>
                  </li>
                  <li>
                    <span className="text-neutral-400">Predicción:</span>{" "}
                    <span className="font-semibold">{result.prediction}</span>
                  </li>
                  <li>
                    <span className="text-neutral-400">Precisión:</span>{" "}
                    <span className="font-semibold">{result.accuracy}%</span>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}