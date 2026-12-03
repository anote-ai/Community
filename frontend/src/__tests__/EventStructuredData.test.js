// Google's Event rich results check these fields; Search Console flagged them
// when missing on the community event pages.
import { eventJsonLd } from "../util/SEO";

const REQUIRED = ["name", "startDate", "endDate", "eventStatus", "location", "image", "performer", "offers", "organizer", "description"];

test("eventJsonLd fills every field Google looks for", () => {
  const ld = eventJsonLd({
    name: "AI Day Fall 2025",
    description: "Talks.",
    path: "/aidayfall2025",
    startDate: "2025-12-09",
    image: "events_images/aidayfall2025.png",
    venue: "Cornell Tech",
    address: { streetAddress: "2 W Loop Rd", postalCode: "10044" },
  });
  for (const field of REQUIRED) expect(ld[field]).toBeTruthy();
  expect(ld["@type"]).toBe("Event");
  expect(ld.endDate).toBe("2025-12-09");
  expect(ld.eventStatus).toBe("https://schema.org/EventScheduled");
  expect(ld.url).toBe("https://anote.ai/community/aidayfall2025");
  expect(ld.image).toEqual(["https://anote.ai/community/events_images/aidayfall2025.png"]);
  expect(ld.location.address).toMatchObject({
    "@type": "PostalAddress",
    streetAddress: "2 W Loop Rd",
    addressLocality: "New York",
    addressRegion: "NY",
    postalCode: "10044",
    addressCountry: "US",
  });
  expect(ld.offers).toMatchObject({ price: "0", priceCurrency: "USD", url: ld.url });
});

test("paid events omit the free offer", () => {
  const ld = eventJsonLd({ name: "x", description: "x", path: "/x", startDate: "2026-01-01", free: false });
  expect(ld.offers).toBeUndefined();
  expect(ld.isAccessibleForFree).toBeUndefined();
});
