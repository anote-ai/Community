import { Helmet } from "react-helmet";

// Canonical public URL of this app (no trailing slash). The community portal
// lives at https://anote.ai/community; override with REACT_APP_SITE_URL for
// other deployments (e.g. the legacy community.anote.ai build).
export const COMMUNITY_URL = (process.env.REACT_APP_SITE_URL || "https://anote.ai/community").replace(/\/+$/, "");
const BASE_URL = COMMUNITY_URL;
const DEFAULT_IMAGE = `${BASE_URL}/logo.png`;

export default function SEO({ title, description, image, path, jsonLd }) {
  const fullTitle = title ? `${title} | Anote Community` : "Anote Community";
  const metaImage = image || DEFAULT_IMAGE;
  const canonical = path && path !== "/" ? `${BASE_URL}${path}` : `${BASE_URL}/`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />

      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={metaImage} />
      <meta property="og:url" content={canonical} />
      <meta property="og:site_name" content="Anote Community" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={metaImage} />

      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Helmet>
  );
}
// Absolute URL for a file in public/ (structured data needs absolute URLs).
export function absoluteAssetUrl(path) {
  return `${COMMUNITY_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

const ANOTE_ORG = { "@type": "Organization", name: "Anote AI", url: "https://anote.ai" };

/**
 * schema.org Event for an in-person community event, with every field Google's
 * Event rich results look for (endDate, eventStatus, location.address, image,
 * performer, offers). Defaults: single-day, in New York, free, organized and
 * presented by Anote AI.
 */
export function eventJsonLd({
  name,
  description,
  path,
  startDate,
  endDate,
  image,
  venue = "New York, NY",
  address = {},
  performer = ANOTE_ORG,
  free = true,
  eventStatus = "EventScheduled",
}) {
  const url = `${COMMUNITY_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name,
    description,
    url,
    startDate,
    endDate: endDate || startDate,
    eventStatus: `https://schema.org/${eventStatus}`,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: [absoluteAssetUrl(image || "logo.png")],
    location: {
      "@type": "Place",
      name: venue,
      address: {
        "@type": "PostalAddress",
        addressLocality: "New York",
        addressRegion: "NY",
        addressCountry: "US",
        ...address,
      },
    },
    organizer: ANOTE_ORG,
    performer,
    ...(free
      ? {
          isAccessibleForFree: true,
          offers: {
            "@type": "Offer",
            url,
            price: "0",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            validFrom: startDate,
          },
        }
      : {}),
  };
}
