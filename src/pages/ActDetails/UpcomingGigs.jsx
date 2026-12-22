import { Link } from "react-router";
import {
  ClockIcon,
  MapPinIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import DateTimeDisplay from "@/components/DateTimeDisplay";
import { useFilteredGigListPath } from "@/searchParams";
import SectionHeading from "@/components/SectionHeading";

// The api renders the act's gigs in date order and only the ones still to come,
// so there is no sorting or filtering to do here.
const UpcomingGig = ({ gig }) => {
  const gigListPath = useFilteredGigListPath();
  return (
    <li
      className="flex flex-col gap-1 border-b border-night-line p-3.5 last:border-b-0"
      aria-label="Upcoming gig"
    >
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
      <p
        className="flex items-center gap-1.5 text-mini text-ink-muted"
        aria-label="Time"
      >
        <ClockIcon className="size-4 shrink-0" />
        <DateTimeDisplay
          value={gig.start_timestamp || gig.date}
          type={gig.start_timestamp ? "dateAndTime" : "date"}
        />
      </p>
      {/* a gig without a venue is unusual but the api does not promise one */}
      {gig.venue && (
        <div
          className="flex items-start gap-1.5 text-mini text-ink-muted"
          aria-label="Venue"
        >
          <MapPinIcon className="mt-px size-4 shrink-0" />
          <div>
            <p className="font-semibold text-ink">
              <Link to={gigListPath({ venueIds: [gig.venue.id] })}>
                {gig.venue.name}
              </Link>
            </p>
            <p aria-label="Venue address">{gig.venue.address}</p>
          </div>
        </div>
      )}
    </li>
  );
};

export default function UpcomingGigs({ gigs = [] }) {
  return (
    <section className="pb-4" aria-label="Upcoming gigs">
      <SectionHeading>Upcoming gigs</SectionHeading>
      {gigs.length === 0 ? (
        <p className="px-4 text-meta text-ink-muted">
          We don&apos;t have any gigs listed for this act just now.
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
}
