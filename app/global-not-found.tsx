import type { Metadata } from "next";
import Link from "next/link";
import { bricolage, inter } from "./fonts";
import "./globals.css";

// Used only for URLs outside /pt, /en and /es (the proxy redirects almost everything before this).
export const metadata: Metadata = { title: "404 · Brisa" };

export default function GlobalNotFound() {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${bricolage.variable}`}>
      <body className="flex min-h-dvh items-center justify-center px-6">
        <div className="flex max-w-[560px] flex-col items-center gap-4 text-center">
          <h1 className="font-display text-[40px] leading-tight font-extrabold">
            Essa praia não está no mapa
          </h1>
          <p lang="en">
            This beach isn&apos;t on the map · <span lang="es">Esta playa no está en el mapa</span>
          </p>
          <p className="flex gap-4 font-semibold">
            <Link href="/pt">Início</Link>
            <Link href="/en" lang="en">
              Home
            </Link>
            <Link href="/es" lang="es">
              Inicio
            </Link>
          </p>
        </div>
      </body>
    </html>
  );
}
