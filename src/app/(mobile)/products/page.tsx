
import Image from "next/image";
import BottomNav from "@/components/bottom-nav";
import EmptyState from "@/components/empty-state";

export default function ProductsPage() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-xl bg-[#FBE9CF] px-5 pb-32 pt-[max(2rem,env(safe-area-inset-top))] font-[Helvetica,Arial,sans-serif]">

      {/* Page heading */}
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5146]">
          VeriMark
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#40233D]">
          Products
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#806D7A]">
          Keep track of the products you've checked.
        </p>
      </header>

      {/* Product collection */}
      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#40233D]">
            Your collection
          </h2>

          <span className="text-xs text-[#9B8792]">
            All products
          </span>
        </div>

        <div className="min-h-[340px] rounded-3xl border border-[#E9D7C2] bg-[#FFF9EF] px-5 py-8 sm:px-8">
          <EmptyState
            bare
            icon={
              <Image
                src="/database.svg"
                alt=""
                width={60}
                height={64}
                unoptimized
                aria-hidden="true"
                style={{
                  filter:
                    "brightness(0) saturate(100%) invert(18%) sepia(13%) saturate(1600%) hue-rotate(260deg) brightness(90%) contrast(90%)",
                }}
              />
            }
            title="No products yet"
            body="Scanned products are sorted here as verified or unverified."
          />
        </div>
      </section>

      {/* Mobile navigation */}
      <BottomNav />
    </main>
  );
}
