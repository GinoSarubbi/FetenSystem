import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nibepo Aike · Mesa de copys",
  description:
    "Interfaz interna para revisar estrategias del mes y aprobar copys hacia Airtable",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="font-sans bg-bg text-ink" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
