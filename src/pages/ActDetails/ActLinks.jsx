import { ArrowTopRightOnSquareIcon as ExternalLinkIcon } from "@heroicons/react/24/outline";
import SectionHeading from "@/components/SectionHeading";

// Everywhere else this act lives on the internet. The api only renders the
// fields it actually holds, so the order here is the order they appear in, and
// anything missing simply drops out.
const ACT_LINKS = [
  { key: "website", label: "Website" },
  { key: "bandcamp_url", label: "Bandcamp" },
  { key: "facebook_url", label: "Facebook" },
  { key: "instagram_url", label: "Instagram" },
  { key: "linktree_url", label: "Linktree" },
  { key: "musicbrainz_url", label: "MusicBrainz" },
  { key: "rym_url", label: "RateYourMusic" },
  { key: "spotify_url", label: "Spotify" },
  { key: "wikipedia_url", label: "Wikipedia" },
  { key: "youtube_url", label: "YouTube" },
];

export default function ActLinks({ act }) {
  const links = ACT_LINKS.filter(({ key }) => act[key]);

  if (links.length === 0) {
    return null;
  }

  return (
    <section aria-label="Act links">
      <SectionHeading>Find them online</SectionHeading>
      <ul className="flex flex-wrap gap-2 px-4">
        {links.map(({ key, label }) => (
          <li key={key}>
            <a
              href={act[key]}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-night-line px-3 text-mini font-semibold text-ink-muted transition-colors hover:text-ink"
            >
              {label}
              <ExternalLinkIcon className="size-3.5" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
