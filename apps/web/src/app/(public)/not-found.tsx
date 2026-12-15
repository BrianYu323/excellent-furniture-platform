import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function PublicNotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-orange-500/30 bg-neutral-900 text-orange-400 shadow-xs">
        <Compass className="h-7 w-7" />
      </div>
      <p className="mt-5 text-xs font-semibold tracking-wider text-orange-400 uppercase">
        404 · Page Not Found
      </p>
      <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
        找不到此頁面或項目 / Resource Not Found
      </h1>
      <p className="mt-3 text-sm text-neutral-400">
        您查閱的產品或項目案例可能已下架或連結有誤。歡迎瀏覽我們的最新產品目錄或聯絡我們查詢。
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-orange-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>瀏覽產品目錄 / Browse Products</span>
        </Link>
        <Link
          href="/contact"
          className="rounded-md border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-sm font-medium text-neutral-200 hover:bg-neutral-800"
        >
          聯絡我們 / Contact Us
        </Link>
      </div>
    </div>
  );
}
