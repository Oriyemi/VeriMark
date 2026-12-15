
import Image from "next/image";
import BottomNav from "@/components/bottom-nav";
import EmptyState from "@/components/empty-state";
import ScanFab from "@/components/scan-fab";

export default function HomePage() {
  return (
    <main className="relative mx-auto min-h-dvh w-full max-w-xl overflow-hidden bg-[#FBE9CF] px-5 pb-32 pt-[max(2rem,env(safe-area-inset-top))] font-[Helvetica,Arial,sans-serif]">

      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5146]">
            VeriMark
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#40233D]">
            Recents
          </h1>
          <p className="mt-2 text-sm text-[#806D7A]">
            Your recently verified products.
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E6D3BF] bg-[#FFF9EF]">
          <Image
            src="/scan.svg"
            alt="VeriMark scanner"
            width={21}
            height={21}
            unoptimized
            aria-hidden="true"
            style={{
              filter:
                "brightness(0) saturate(100%) invert(18%) sepia(13%) saturate(1600%) hue-rotate(260deg) brightness(90%) contrast(90%)",
            }}
          />
        </div>
      </header>

      {/* Recent scans */}
      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#40233D]">
            Your activity
          </h2>
          <span className="text-xs text-[#9B8792]">
            Recent checks
          </span>
        </div>

        <div className="min-h-[340px] rounded-3xl border border-[#E9D7C2] bg-[#FFF9EF] px-5 py-8 sm:px-8">
          <EmptyState
            bare
            icon={
              <Image
                src="/scan.svg"
                alt=""
                width={76}
                height={76}
                unoptimized
                aria-hidden="true"
                style={{
                  filter:
                    "brightness(0) saturate(100%) invert(24%) sepia(14%) saturate(1200%) hue-rotate(260deg) brightness(88%) contrast(90%)",
                }}
              />
            }
            title="No scans yet"
            body="Products you check will show up here, so you can find them again."
          />
        </div>
      </section>

      {/* Floating scanner */}
      <ScanFab />

      {/* Mobile navigation */}
      <BottomNav />
    </main>
  );
}
