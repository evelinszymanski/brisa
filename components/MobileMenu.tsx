"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const ITEMS = [
  { href: "/praias", key: "beaches" },
  { href: "/lagoas", key: "lagoons" },
  { href: "/mapa", key: "map" },
  { href: "/como-ler-os-dados", key: "howTo" },
] as const;

/** Navigation for small screens: a button that opens a list of the same links as the desktop menu. */
export function MobileMenu() {
  const t = useTranslations("Nav");
  const [open, setOpen] = useState(false);

  // Escape closes the menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="menu-mobile"
        aria-label={open ? t("closeMenu") : t("openMenu")}
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-white/70 text-ocean-900"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
        </svg>
      </button>
      {open ? (
        <nav
          id="menu-mobile"
          aria-label={t("label")}
          className="absolute inset-x-6 top-full z-40 rounded-[22px] border border-sand-200 bg-white p-2 shadow-lg"
        >
          <ul className="m-0 flex list-none flex-col p-0">
            {ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="hover:bg-sand-100 flex min-h-12 items-center rounded-2xl px-4 font-semibold text-ocean-900 no-underline"
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
