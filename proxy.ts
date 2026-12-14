import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Detects the language (NEXT_LOCALE cookie → Accept-Language → pt) and redirects to /pt, /en or /es.
export default createMiddleware(routing);

export const config = {
  // Everything except the API, Next/Vercel internals and files with an extension (images, video…).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
