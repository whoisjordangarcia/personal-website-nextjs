import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest,
} from "next/server";

import { crawlerReport } from "@/lib/tally-crawl";

/** Report a crawler that never runs JavaScript to Tally (best effort). */
export function proxy(request: NextRequest, event: NextFetchEvent) {
  const report = crawlerReport(
    process.env.TALLY_CRAWL_TOKEN,
    request.headers.get("user-agent") ?? "",
    request.nextUrl.pathname + request.nextUrl.search,
  );
  if (report) {
    // After the answer, with a limit: a slow Tally must never slow the page.
    event.waitUntil(
      fetch(report.url, {
        ...report.init,
        signal: AbortSignal.timeout(5000),
      }).catch(() => {}),
    );
  }
  return NextResponse.next();
}

export const config = {
  // Static files do not need a beacon; crawlers request pages.
  matcher: [
    "/((?!_next/|favicon.ico|.*\\.(?:png|jpe?g|gif|svg|ico|webp|avif|css|js|map|woff2?|txt|xml)$).*)",
  ],
};
