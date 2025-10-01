import Link from "next/link";
import "./globals.css";

export const metadata = { title: "Avanzada" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-neutral-950 text-neutral-100">
        {/* Navbar */}
        <nav className="sticky top-0 z-50 border-b border-neutral-800 bg-neutral-900/80 backdrop-blur">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-6">
            <div className="font-semibold tracking-wide">Avanzada</div>
            <div className="flex gap-4 text-sm">
              <Link href="/" className="text-blue-400 hover:text-blue-300 transition-colors">Home</Link>
              <Link href="/history" className="text-blue-400 hover:text-blue-300 transition-colors">Log</Link>
            </div>
          </div>
        </nav>

        {/* Page container */}
        <main className="min-h-screen">
          <div className="max-w-5xl mx-auto px-4 py-10">{children}</div>
        </main>
      </body>
    </html>
  );
}