import Link from "next/link";
import { ArrowRight, Mic, Search } from "lucide-react";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8 py-4 sm:py-8">
      <section className="passbook-sheet rounded-lg p-6 sm:p-10">
        <h1 className="font-display text-3xl font-bold leading-[1.15] tracking-tight text-[#1b365d] sm:text-4xl">
          Need help with ration, farmer relief, or a certificate?
        </h1>

        <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#3c5477]">
          Speak or type your issue in Odia, Hindi, or English. We check your
          records only after you say yes—no document scans needed—and an officer
          reviews every request.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/citizen"
            className="inline-flex items-center gap-2 rounded-md bg-[#b83a24] px-5 py-3 text-sm font-bold text-[#fffdf8] transition hover:bg-[#9c2f1c]"
          >
            <Mic className="h-4 w-4" />
            File a Grievance
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/citizen?tab=track"
            className="inline-flex items-center gap-2 rounded-md border-[1.5px] border-[#1b365d] bg-[#faf5e8] px-5 py-3 text-sm font-bold text-[#1b365d] transition hover:bg-[#ede5d4]"
          >
            <Search className="h-4 w-4" />
            Check Request Status
          </Link>
        </div>

        <div className="mt-8 border-t border-[#c9bea8] pt-5">
          <div className="grid gap-3 text-sm sm:grid-cols-3">
            <div>
              <div className="font-bold text-[#1b365d]">Ration &amp; PDS</div>
              <div className="text-xs text-[#3c5477]">
                Dealer quota &amp; card issues
              </div>
            </div>
            <div>
              <div className="font-bold text-[#1b365d]">Farmer Relief</div>
              <div className="text-xs text-[#3c5477]">
                Crop loss &amp; subsidy support
              </div>
            </div>
            <div>
              <div className="font-bold text-[#1b365d]">Certificates</div>
              <div className="text-xs text-[#3c5477]">
                Income, caste &amp; land records
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-sm text-[#3c5477]">
        <span>Helping someone at a village centre or on weak 2G?</span>
        <Link
          href="/assisted"
          className="font-bold text-[#1b365d] underline underline-offset-4 hover:text-[#b83a24]"
        >
          Open CSC Assisted Kiosk →
        </Link>
      </div>
    </div>
  );
}
