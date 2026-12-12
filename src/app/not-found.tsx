import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-bold text-rose-700">৪০৪</p>
      <h1 className="text-2xl font-bold text-stone-900 mt-4">
        পৃষ্ঠাটি খুঁজে পাওয়া যায়নি
      </h1>
      <p className="text-sm text-stone-500 mt-2 max-w-md">
        আপনি যে লিংকটি খুঁজছেন তা হয়তো সরানো হয়েছে অথবা ঠিকানাটি সঠিক নয়।
      </p>
      <div className="flex items-center gap-3 mt-6">
        <Link
          href="/"
          className="px-5 py-2.5 bg-rose-700 hover:bg-rose-800 text-white text-sm font-medium rounded-xl transition"
        >
          হোমপেজে ফিরে যান
        </Link>
        <Link
          href="/shop"
          className="px-5 py-2.5 border border-stone-300 hover:bg-stone-50 text-stone-700 text-sm font-medium rounded-xl transition"
        >
          শপ দেখুন
        </Link>
      </div>
    </div>
  );
}
