import BaseContainer from './BaseContainer';

export default function PageSkeleton() {
  return (
    <BaseContainer className="py-8 sm:py-12" aria-busy="true" aria-label="Memuat halaman">
      <div className="animate-pulse space-y-6">
        <div className="rounded-2xl border border-cream-dark bg-cream-soft p-6 sm:p-8 shadow-sm">
          <div className="h-4 w-32 rounded-full bg-cream-dark" />
          <div className="mt-4 h-8 w-3/4 max-w-md rounded-lg bg-cream-dark" />
          <div className="mt-3 h-4 w-full max-w-2xl rounded-lg bg-cream-dark/80" />
          <div className="mt-2 h-4 w-2/3 max-w-xl rounded-lg bg-cream-dark/70" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-cream-dark bg-cream-soft p-6 shadow-sm space-y-4"
            >
              <div className="h-10 w-10 rounded-xl bg-cream-dark" />
              <div className="h-5 w-2/3 rounded-md bg-cream-dark" />
              <div className="space-y-2">
                <div className="h-3.5 w-full rounded bg-cream-dark/80" />
                <div className="h-3.5 w-5/6 rounded bg-cream-dark/70" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </BaseContainer>
  );
}
