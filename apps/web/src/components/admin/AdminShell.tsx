"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Building2,
  ExternalLink,
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Sparkles,
  X,
} from "lucide-react";
import {
  adminGetMe,
  clearAdminSession,
  getAdminToken,
  getAdminUser,
  type AdminUser,
} from "@/lib/admin-api";

interface AdminNavItem {
  href: string;
  labelZh: string;
  labelEn: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: AdminNavItem[] = [
  { href: "/admin", labelZh: "總覽", labelEn: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", labelZh: "產品管理", labelEn: "Products", icon: Package },
  { href: "/admin/cases", labelZh: "項目案例", labelEn: "Cases", icon: Building2 },
  { href: "/admin/documents", labelZh: "報價與單據", labelEn: "Documents", icon: FileText },
  { href: "/admin/inquiries", labelZh: "客戶查詢", labelEn: "Inquiries", icon: MessageSquare },
  { href: "/admin/ai", labelZh: "AI 助手", labelEn: "AI Workbench", icon: Sparkles },
];

function isActiveNav(pathname: string, href: string): boolean {
  if (href === "/admin") {
    return pathname === "/admin";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface AdminShellProps {
  titleZh: string;
  titleEn: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function AdminShell({
  titleZh,
  titleEn,
  subtitle,
  actions,
  children,
}: AdminShellProps) {
  const pathname = usePathname() ?? "/admin";
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function verifySession() {
      const token = getAdminToken();
      if (!token) {
        router.replace("/admin/login");
        return;
      }

      const cachedUser = getAdminUser();
      if (cachedUser && !cancelled) {
        setUser(cachedUser);
      }

      try {
        const me = await adminGetMe();
        if (!cancelled) {
          setUser(me);
          setChecking(false);
        }
      } catch {
        clearAdminSession();
        if (!cancelled) {
          router.replace("/admin/login");
        }
      }
    }

    void verifySession();
    return () => {
      cancelled = true;
    };
  }, [router]);

  function handleLogout() {
    clearAdminSession();
    router.replace("/admin/login");
  }

  if (checking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-950 text-neutral-300">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
        <p className="mt-3 text-sm">驗證登入狀態 / Verifying admin session...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-neutral-950 text-neutral-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-neutral-800 bg-black lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-neutral-800 px-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-orange-500/40 bg-white p-0.5">
            <img
              src="/images/logo.jpg"
              alt="Excellent Office Furniture Limited Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-white">Admin Console</div>
            <div className="truncate text-[11px] text-neutral-400">卓越辦公家俬後台</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Admin Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActiveNav(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "border border-orange-500/30 bg-orange-500/15 text-orange-400"
                    : "text-neutral-300 hover:bg-neutral-900 hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-orange-400" : "text-neutral-400"}`} />
                <span className="truncate">
                  {item.labelZh} · {item.labelEn}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-neutral-800 p-4 space-y-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs text-neutral-300 transition-colors hover:border-orange-500/50 hover:text-orange-400"
          >
            <span>瀏覽公開網站 / Public Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>

          {user && (
            <div className="rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2.5">
              <div className="flex items-center justify-between">
                <span className="truncate text-xs font-semibold text-white">{user.name}</span>
                <span className="rounded bg-orange-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-orange-400">
                  {user.role}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-neutral-400">{user.email}</p>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-neutral-300 transition-colors hover:border-red-500/50 hover:text-red-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>登出 / Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-neutral-800 bg-neutral-950/95 px-4 py-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex items-center justify-center rounded-md border border-neutral-800 bg-neutral-900 p-2 text-neutral-200 lg:hidden"
                aria-label="Toggle admin menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <div>
                <h1 className="text-lg font-semibold text-white sm:text-xl">
                  {titleZh} <span className="text-neutral-500">/</span>{" "}
                  <span className="text-orange-400">{titleEn}</span>
                </h1>
                {subtitle && <p className="mt-0.5 text-xs text-neutral-400">{subtitle}</p>}
              </div>
            </div>

            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>

          {mobileOpen && (
            <nav className="mt-4 flex flex-col gap-1 border-t border-neutral-800 pt-3 lg:hidden">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActiveNav(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium ${
                      active
                        ? "border border-orange-500/30 bg-orange-500/15 text-orange-400"
                        : "text-neutral-300 hover:bg-neutral-900"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>
                      {item.labelZh} · {item.labelEn}
                    </span>
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs font-medium text-neutral-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>登出 / Sign Out</span>
              </button>
            </nav>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
