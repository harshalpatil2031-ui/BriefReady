/** The star field and nebula use static artwork and CSS motion. */
export function AmbientBackdrop() {
  return (
    <div aria-hidden="true" className="brief-backdrop pointer-events-none fixed inset-0 z-0">
      <div className="galaxy-stars" />
    </div>
  );
}
