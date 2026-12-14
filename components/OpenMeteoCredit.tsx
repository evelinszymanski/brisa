/** Attribution required by Open-Meteo's CC BY 4.0 license: a link next to where the data appears. [open-meteo-terms] */
export function OpenMeteoCredit({
  tone = "light",
  className = "",
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <p className={`text-[13px] ${tone === "dark" ? "text-[#e6eef3]" : "text-slate-500"} ${className}`}>
      <a
        href="https://open-meteo.com/"
        rel="noopener"
        lang="en"
        className={tone === "dark" ? "text-white underline hover:text-white" : undefined}
      >
        Weather data by Open-Meteo.com
      </a>
    </p>
  );
}
