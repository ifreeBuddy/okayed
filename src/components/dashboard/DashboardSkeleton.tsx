export function DashboardSkeleton() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <header className="h-16 sticky top-0 z-30 bg-canvas/85 backdrop-blur-sm">
        <div className="max-w-[1040px] mx-auto h-full px-6 flex items-center justify-between gap-4">
          <div className="h-7 w-24 rounded-full bg-subtle animate-pulse" />
          <div className="h-10 w-80 rounded-full bg-subtle animate-pulse" />
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1040px] mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="h-7 w-36 rounded-md bg-subtle animate-pulse" />
          <div className="h-7 w-28 rounded-full bg-subtle animate-pulse" />
        </div>

        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-surface border border-outline rounded-lg p-4 h-[68px] flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <div className="h-4 w-48 rounded bg-subtle animate-pulse" />
                <div className="h-5 w-10 rounded-full bg-subtle animate-pulse" />
                <div className="h-5 w-24 rounded-full bg-subtle animate-pulse" />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-8 w-20 rounded-full bg-subtle animate-pulse" />
                <div className="h-8 w-24 rounded-full bg-subtle animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
