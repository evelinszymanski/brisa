import { useFormatter, useTranslations } from "next-intl";
import type { Analysis } from "@/lib/sources/ima";

/** Translated name of each point status. */
export function useStatusNames() {
  const t = useTranslations("Water");
  return {
    good: t("statusGood"),
    poor: t("statusPoor"),
    suspended: t("statusSuspended"),
    undetermined: t("statusUndetermined"),
  } as const;
}

/** Date formatters for an ISO date (YYYY-MM-DD): "14 de dezembro" and "14 dez". */
export function useDateFormats() {
  const f = useFormatter();
  const format = (iso: string, month: "long" | "short") =>
    f.dateTime(new Date(`${iso}T12:00:00Z`), { day: "numeric", month, timeZone: "UTC" });
  return { longDate: (iso: string) => format(iso, "long"), shortDate: (iso: string) => format(iso, "short") };
}

/** E. coli value with its qualifier ("<10", ">500"), or a dash when absent. */
export const formatEcoli = (a: Analysis) =>
  a.ecoli
    ? `${a.ecoli.qualifier === "lt" ? "<" : a.ecoli.qualifier === "gt" ? ">" : ""}${a.ecoli.value}`
    : "—";
