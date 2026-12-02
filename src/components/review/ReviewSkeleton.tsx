export function ReviewSkeleton() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <header className="h-16 sticky top-0 z-30 bg-canvas/85 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto h-full px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-subtle animate-pulse" />
            <div className="h-4 w-40 rounded bg-subtle animate-pulse" />
            <div className="h-6 w-12 rounded-full bg-subtle animate-pulse" />
          </div>
          <div className="h-10 w-56 rounded-full bg-subtle animate-pulse" />
        </div>
      </header>

      <main className="flex-1 px-6 pt-2 pb-28 flex flex-col items-center justify-center">
        <div className="max-w-5xl w-full h-[68vh] bg-surface border border-outline rounded-lg stage-shadow animate-pulse" />
      </main>
    </div>
  );
}
