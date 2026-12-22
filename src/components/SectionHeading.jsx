// The small uppercase label over each block of an act or venue page, as the gig page
// labels its lineup.
const SectionHeading = ({ children }) => (
  <h2 className="px-4 pb-2 text-micro font-semibold tracking-[0.12em] text-ink-muted uppercase">
    {children}
  </h2>
);

export default SectionHeading;
