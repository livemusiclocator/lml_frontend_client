import { Link } from "react-router";
import {
  MapPinIcon,
  ChevronRightIcon,
  ArrowTopRightOnSquareIcon,
  GlobeAltIcon,
} from "@heroicons/react/24/outline";
import { useVenue } from "@/hooks/api";
import { useFilteredGigListPath } from "@/searchParams";
import DateTimeDisplay from "@/components/DateTimeDisplay";
import LoadingSpinner from "@/components/LoadingSpinner";
import BackLink from "@/layouts/Explorer/BackLink";
import SectionHeading from "@/components/SectionHeading";

// as on a gig page, the top of the page is a window onto the map behind it,
// which shows this venue's pin. From tablet up the map is beside the page, so
// the window shrinks to a bar holding the back control.
const HERO_HEIGHT = "h-[170px] md:h-17 md:bg-night";

const DirectionsCallToAction = ({ venue }) => {
  if (!venue.location_url) {
    return null;
  }
  return (
    <div className="px-4 pb-4">
      <a
        href={venue.location_url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-13 items-center justify-center gap-2 rounded-xl bg-lmlpink text-item font-bold text-white"
      >
        <MapPinIcon className="size-4.5" />
        Get directions
      </a>
    </div>
  );
};

const Lineup = ({ sets }) => {
  const acts = sets.map((set) => set.act).filter(Boolean);
  if (acts.length === 0) {
    return null;
  }
  return (
    <p className="text-mini text-ink-muted" aria-label="Lineup">
      {acts.map((act, index) => (
        <span key={act.id || index}>
          {index > 0 && ", "}
          {act.id ? (
            <Link to={`/acts/${act.id}`} className="hover:text-ink">
              {act.name}
            </Link>
          ) : (
            act.name
          )}
        </span>
      ))}
    </p>
  );
};

// The api renders a venue's gigs in date order and only the ones still to come.
const UpcomingGig = ({ gig }) => (
  <li
    className="flex flex-col gap-1 border-b border-night-line p-3.5 last:border-b-0"
    aria-label="Upcoming gig"
  >
    <p className="font-mono text-micro font-medium tracking-[0.12em] text-lmlpink-light uppercase">
      <DateTimeDisplay value={gig.date} type="weekdayDate" />
      {gig.start_time && ` · ${gig.start_time}`}
    </p>
    <h3 className="flex flex-wrap items-center gap-2 text-item font-bold">
      <Link to={`/gigs/${gig.id}`} className="flex grow items-center gap-2">
        <span className="grow">
          {gig.name}
          {gig.status === "cancelled" && (
            <span className="text-ink-muted"> (cancelled)</span>
          )}
        </span>
        <ChevronRightIcon className="size-4 shrink-0 text-ink-dim" />
      </Link>
      {gig.ticket_status === "selling_fast" && (
        <span className="rounded-full bg-lmlpink/15 px-2 py-0.5 text-micro font-semibold text-lmlpink-light">
          SELLING FAST
        </span>
      )}
      {gig.ticket_status === "sold_out" && (
        <span className="rounded-full bg-night-chip px-2 py-0.5 text-micro font-semibold text-ink-muted">
          SOLD OUT
        </span>
      )}
    </h3>
    <Lineup sets={gig.sets || []} />
  </li>
);

const UpcomingGigs = ({ gigs }) => (
  <section className="pb-4" aria-label="Upcoming gigs">
    <SectionHeading>Coming up</SectionHeading>
    {gigs.length === 0 ? (
      <p className="px-4 text-meta text-ink-muted">
        We don&apos;t have any gigs listed here just now.
      </p>
    ) : (
      <ul className="mx-4 flex flex-col rounded-xl border border-night-line bg-night-raised">
        {gigs.map((gig) => (
          <UpcomingGig key={gig.id} gig={gig} />
        ))}
      </ul>
    )}
  </section>
);

const VenueError = ({ error }) => (
  <div className="flex flex-col items-center gap-4 p-8 text-center">
    <h2 className="text-title font-bold">Venue not found</h2>
    <p className="text-meta text-ink-muted">
      {error.status === 404
        ? "We don't seem to know about this venue."
        : "Venue details are unavailable right now - please try again later."}
    </p>
  </div>
);

const VenueDetails = () => {
  const { data: venue, isLoading, error } = useVenue();
  const gigListPath = useFilteredGigListPath();

  return (
    <article className="min-h-full">
      {/* see-through window onto the map, holding the page controls */}
      <div className={`relative ${HERO_HEIGHT}`}>
        <div className="absolute inset-x-0 top-0 flex items-start p-3">
          <BackLink className="bg-night/70 text-ink" />
        </div>
      </div>

      <div className="min-h-[calc(100%-170px)] bg-night pb-6">
        {isLoading && !venue && <LoadingSpinner />}
        {error && <VenueError error={error} />}

        {venue && (
          <>
            <header className="flex flex-col gap-2 p-4">
              <p className="font-mono text-micro font-medium tracking-[0.12em] text-lmlpink-light uppercase">
                Venue
              </p>
              <h1 className="text-title leading-tight font-bold -tracking-[0.02em] text-pretty">
                {venue.name}
              </h1>
              {venue.address && (
                <p className="flex items-start gap-1.5 text-meta font-medium text-ink-muted">
                  <MapPinIcon className="mt-px size-4 shrink-0" />
                  <span>
                    {venue.address}
                    {venue.capacity ? ` · holds ${venue.capacity}` : ""}
                  </span>
                </p>
              )}
              {venue.website && (
                <a
                  href={venue.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-meta font-semibold text-lmlpink-light"
                >
                  <GlobeAltIcon className="size-4 shrink-0" />
                  Website
                  <ArrowTopRightOnSquareIcon className="size-3.5" />
                </a>
              )}
            </header>

            <DirectionsCallToAction venue={venue} />

            <UpcomingGigs gigs={venue.upcomingGigs} />

            <div className="px-4">
              <Link
                to={gigListPath({ venueIds: [venue.id] })}
                className="flex items-center justify-between gap-3 rounded-xl border border-night-line bg-night-raised p-3.5"
              >
                <span className="truncate text-meta font-semibold">
                  All gigs at {venue.name} on the map
                </span>
                <ChevronRightIcon className="size-4 shrink-0 text-ink-dim" />
              </Link>
            </div>
          </>
        )}
      </div>
    </article>
  );
};

export default VenueDetails;
