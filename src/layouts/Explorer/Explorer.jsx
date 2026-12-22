import { useState, useEffect } from "react";
import { Outlet, useLocation, useMatches } from "react-router";
import { compact } from "lodash-es";
import Map from "./Map";
import Announcements from "./Announcements";
import Chrome from "./Chrome";
import BottomSheet from "./BottomSheet";
import FilterDrawer from "./FilterDrawer";

// pages about one place, where the map is a strip showing that place above the
// page rather than the whole background
const HERO_MAP_ROUTES = ["singleGig", "singleVenue"];

const useRouteKind = () => {
  const matches = useMatches();
  return (
    compact(matches.map((match) => match.handle?.datasourceKey))[0] ?? "gigList"
  );
};

/**
 * The explorer.
 *
 * One map for the whole layout: it fills the screen behind the gig list, and
 * shrinks to a hero strip on a gig page rather than being replaced by a
 * placeholder image. The list rides over it in a sheet you can drag.
 */
export default function Explorer() {
  const routeKind = useRouteKind();
  const location = useLocation();
  const [snap, setSnap] = useState("full");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const isList = routeKind === "gigList";
  // the sheet position is the view: dragged all the way up is the list, anything
  // less means you are looking at the map
  const view = snap === "full" ? "list" : "map";

  useEffect(() => {
    setSnap("full");
    setFiltersOpen(false);
  }, [location.pathname]);

  return (
    <main className="explorer">
      <Announcements />

      {isList && (
        <Chrome
          view={view}
          onViewChange={(next) => setSnap(next === "map" ? "mid" : "full")}
          onOpenFilters={() => setFiltersOpen(true)}
        />
      )}

      <div className="stage">
        <div
          className={`map-pane ${HERO_MAP_ROUTES.includes(routeKind) ? "is-hero" : "is-full"}`}
        >
          <Map />
        </div>

        {isList ? (
          <BottomSheet snap={snap} onSnapChange={setSnap}>
            <Outlet context={{ listMaximised: snap === "full" }} />
          </BottomSheet>
        ) : (
          <div className="panel">
            <Outlet context={{ listMaximised: true }} />
          </div>
        )}
      </div>

      {filtersOpen && <FilterDrawer onClose={() => setFiltersOpen(false)} />}
    </main>
  );
}
