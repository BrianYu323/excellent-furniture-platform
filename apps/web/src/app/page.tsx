import { DEFAULT_COMPANY_PROFILE, formatHkdFromCents } from "@repo/shared";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-12">
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Wave 0 Foundation
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          {DEFAULT_COMPANY_PROFILE.nameEn}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {DEFAULT_COMPANY_PROFILE.addressEn} &bull; Tel: {DEFAULT_COMPANY_PROFILE.phone}
        </p>
        <p className="mt-4 text-sm text-slate-700">
          Shared contract pricing check: {formatHkdFromCents(720000)}
        </p>
      </div>
    </main>
  );
}
