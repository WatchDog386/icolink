export function LoadingOverlay() {
  return (
    <main className="fixed top-4 right-4 z-50 flex items-center gap-2.5 rounded-full bg-white/80 backdrop-blur-sm px-5 py-3 shadow-lg">
      <span
        aria-hidden
        className="size-5 animate-spin rounded-full border-[3px] border-brand/15 border-t-brand"
      />
      <span className="text-[13px] font-medium tracking-wide text-gray-700">
        Loading…
      </span>
    </main>
  );
}
