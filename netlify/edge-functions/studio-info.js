/* global Netlify */

/**
 * Netlify Edge Function serving a cached JSON API endpoint with studio status
 * and visitor edge context at `/edge/studio-info`.
 */
export default async function studioInfoHandler(request, context) {
  const url = new URL(request.url);
  const env = typeof Netlify !== "undefined" ? Netlify.env : null;

  const payload = {
    ok: true,
    studio: "HSmusic studio",
    openHours: "10:00 - 23:00",
    rooms: [
      { id: "hs-studio-1", name: "HS Studio 1", capacity: 8, pricePerHour: 350 },
      { id: "hs-studio-2", name: "HS Studio 2", capacity: 30, pricePerHour: 850 },
    ],
    privateSpaceUrl: "/?view=private-space",
    edge: {
      region: context.server?.region || "edge",
      requestId: context.requestId || null,
      site: context.site?.name || "hsmusic_studio",
      visitorCountry: context.geo?.country?.code || null,
      visitorCity: context.geo?.city || null,
      timezone: context.geo?.timezone || "Asia/Bangkok",
    },
    firebaseProject: env?.get("NEXT_PUBLIC_FIREBASE_PROJECT_ID") || null,
    query: Object.fromEntries(url.searchParams.entries()),
    timestamp: new Date().toISOString(),
  };

  return Response.json(payload, {
    status: 200,
    headers: {
      "cache-control": "public, max-age=0, s-maxage=60",
    },
  });
}

export const config = {
  path: "/edge/studio-info",
  method: ["GET"],
  cache: "manual",
};
