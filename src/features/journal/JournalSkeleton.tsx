import { Skeleton } from '../../components/ui/Skeleton'

/** Shape of the journal while the repository loads, so the layout never jumps. */
export function JournalSkeleton() {
  return (
    <div className="min-h-screen bg-ink-950">
      <aside className="fixed inset-y-0 left-0 hidden w-[248px] flex-col border-r border-white/[0.06] bg-ink-925/70 p-5 lg:flex">
        <Skeleton className="h-8 w-32" />
        <div className="mt-10 space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-3 h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <Skeleton className="mt-8 h-9 w-full rounded-xl" />
        <div className="mt-auto space-y-3">
          <Skeleton className="h-[132px] w-full rounded-xl" />
          <Skeleton className="h-7 w-full" />
          <Skeleton className="h-7 w-full" />
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <div className="flex h-14 items-center gap-3 border-b border-white/[0.055] px-4 sm:h-16 sm:px-6 lg:px-8">
          <Skeleton className="h-7 w-24 lg:hidden" />
          <Skeleton className="ml-auto h-8 w-32 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>

        <main className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-7">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-8 w-64" />
          <Skeleton className="mt-3 h-4 w-96 max-w-full" />

          <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} className="h-[126px] rounded-2xl" />
            ))}
          </div>

          <div className="mt-3 grid gap-3 xl:grid-cols-[1.55fr_1fr]">
            <Skeleton className="h-[300px] rounded-2xl" />
            <Skeleton className="h-[300px] rounded-2xl" />
          </div>
        </main>
      </div>
    </div>
  )
}
