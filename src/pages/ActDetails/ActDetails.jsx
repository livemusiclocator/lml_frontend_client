import { Link } from "react-router";
import { compact } from "lodash-es";
import { MapPinIcon } from "@heroicons/react/24/outline";
import { useAct } from "@/hooks/api";
import getConfig from "@/config";
import { useFilteredGigListPath } from "@/searchParams";
import LoadingSpinner from "@/components/LoadingSpinner";
import Chip from "@/components/Chip";
import BackLink from "@/layouts/Explorer/BackLink";
import ActLinks from "./ActLinks";
import UpcomingGigs from "./UpcomingGigs";

// Where the act is from, as far as we know it: an lml location id, which the
// config knows a nicer caption for, and/or a country.
const actOrigin = (act) => {
  const { allLocations } = getConfig();
  const location = allLocations.find(({ id }) => id === act.location);
  return compact([location?.caption || act.location, act.country]).join(", ");
};

const ActHeader = ({ act }) => {
  const origin = actOrigin(act);

  return (
    <header className="flex flex-col gap-2 p-4">
      <p className="font-mono text-micro font-medium tracking-[0.12em] text-lmlpink-light uppercase">
        Act
      </p>
      <h1 className="text-title leading-tight font-bold -tracking-[0.02em] break-words text-pretty">
        {act.name}
      </h1>
      {origin && (
        <p className="flex items-center gap-1.5 text-meta font-medium text-ink-muted">
          <MapPinIcon className="size-4 shrink-0" />
          {origin}
        </p>
      )}
    </header>
  );
};

const ActGenres = ({ genres }) => {
  const gigListPath = useFilteredGigListPath();
  return (
    <div className="flex flex-wrap gap-2 px-4 pb-4">
      {genres.map(({ id, value, caption }) => (
        <Link key={id} to={gigListPath({ genreTagIds: [value] })}>
          <Chip variant="accent">{caption}</Chip>
        </Link>
      ))}
    </div>
  );
};

const ActError = ({ error }) => {
  const gigListPath = useFilteredGigListPath();
  return (
    <div className="flex flex-col items-center gap-4 p-8 text-center">
      <h2 className="text-title font-bold">Act not found</h2>
      {error.status == 404 ? (
        <p className="text-meta text-ink-muted">
          We don&apos;t seem to know about this act. Maybe you could try{" "}
          <Link to={gigListPath()} className="font-semibold text-lmlpink-light">
            looking for them here
          </Link>
          .
        </p>
      ) : (
        <p className="text-meta text-ink-muted">
          Act details are unavailable right now - please try again later or{" "}
          <a href="/contact" className="font-semibold text-lmlpink-light">
            contact us
          </a>
          .
        </p>
      )}
    </div>
  );
};

export default function ActDetails() {
  const { data: act, isLoading, error } = useAct();

  return (
    <article className="min-h-full bg-night pb-6">
      <div className="p-3">
        <BackLink className="bg-night-raised text-ink" />
      </div>

      {(isLoading || (!act && !error)) && <LoadingSpinner />}
      {error && <ActError error={error} />}
      {act && (
        <>
          <ActHeader act={act} />
          {act.genreTags.length > 0 && <ActGenres genres={act.genreTags} />}
          <UpcomingGigs gigs={act.upcoming_gigs} />
          <ActLinks act={act} />
        </>
      )}
    </article>
  );
}
