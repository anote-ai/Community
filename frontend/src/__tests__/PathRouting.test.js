// The app is mounted at anote.ai/community. Old community.anote.ai/community/*
// links must land on the flattened portal routes.
import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import LegacyCommunityRedirect from "../landing_page/LegacyCommunityRedirect";
import { COMMUNITY_URL } from "../util/SEO";
import { communityBase, communityEventsPath, legacyCommunityBase } from "../constants/RouteConstants";

function Where() {
  const location = useLocation();
  return <div data-testid="where">{location.pathname + location.search + location.hash}</div>;
}

function renderAt(url) {
  cleanup();
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path={`${legacyCommunityBase}/*`} element={<LegacyCommunityRedirect />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>
  );
  return screen.getByTestId("where").textContent;
}

test("legacy /community/<page> links redirect to /<page>, keeping query and hash", () => {
  expect(renderAt("/community/events?city=nyc#upcoming")).toBe("/events?city=nyc#upcoming");
  expect(renderAt("/community/admin/create-event")).toBe("/admin/create-event");
  expect(renderAt("/community")).toBe("/");
});

test("non-legacy paths are untouched", () => {
  expect(renderAt("/aidayfall2025")).toBe("/aidayfall2025");
});

test("portal routes are flattened and canonical URLs point at anote.ai/community", () => {
  expect(communityBase).toBe("");
  expect(communityEventsPath).toBe("/events");
  expect(COMMUNITY_URL).toBe("https://anote.ai/community");
});

// Guard: files in public/ must be referenced through process.env.PUBLIC_URL,
// otherwise they 404 when the app is served from /community/.
test("no absolute references to public/ assets in src", () => {
  const fs = require("fs");
  const path = require("path");
  const root = path.join(__dirname, "..", "..");
  const publicNames = fs.readdirSync(path.join(root, "public")).filter((n) => n !== "index.html");
  const escaped = publicNames.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const rx = new RegExp(`(?<!PUBLIC_URL \\+ )["'\`]/(?:${escaped})(?=[/"'\`])`, "g");
  const offenders = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "__tests__") walk(full);
      } else if (/\.(js|jsx)$/.test(entry.name)) {
        const src = fs.readFileSync(full, "utf8");
        for (const m of src.matchAll(rx)) {
          // route constants that happen to share a name with a public folder
          if (/RouteConstants\.js$/.test(full)) continue;
          offenders.push(`${path.relative(root, full)}: ${m[0]}`);
        }
      }
    }
  };
  walk(path.join(root, "src"));
  expect(offenders).toEqual([]);
});
