/* Static cached grain tile via CSS background instead of live SVG <feTurbulence>
   + mix-blend-mode: multiply, which forces full-screen CPU recompositing on scroll. */
export function PaperGrain() {
  return <div className="paper-grain" aria-hidden="true" />;
}
