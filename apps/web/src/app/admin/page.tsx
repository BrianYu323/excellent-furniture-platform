"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Building2,
  FileText,
  Loader2,
  MessageSquare,
  Package,
  Plus,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { formatHkdFromCents } from "@repo/shared";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  adminCreateUser,
  adminGetMe,
  adminListCases,
  adminListDocuments,
  adminListInquiries,
  adminListProducts,
  type AdminUser,
  type DocumentListItemDto,
  type InquiryDto,
} from "@/lib/admin-api";

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [me, setMe] = useState<AdminUser | null>(null);
  const [counts, setCounts] = useState({
    products: 0,
    cases: 0,
    documents: 0,
    newInquiries: 0,
  });
  const [recentDocs, setRecentDocs] = useState<DocumentListItemDto[]>([]);
  const [recentInquiries, setRecentInquiries] = useState<InquiryDto[]>([]);

  const [showUserModal, setShowUserModal] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<"STAFF" | "ADMIN">("STAFF");
  const [creatingUser, setCreatingUser] = useState(false);
  const [userNotice, setUserNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [user, productsRes, casesRes, docsRes, newInqRes, recentInqRes] =
          await Promise.all([
            adminGetMe(),
            adminListProducts({ page: 1, pageSize: 1 }),
            adminListCases({ page: 1, pageSize: 1 }),
            adminListDocuments({ page: 1, pageSize: 5 }),
            adminListInquiries({ status: "NEW", page: 1, pageSize: 1 }),
            adminListInquiries({ page: 1, pageSize: 5 }),
          ]);

        if (cancelled) return;
        setMe(user);
        setCounts({
          products: productsRes.total,
          cases: casesRes.total,
          documents: docsRes.total,
          newInquiries: newInqRes.total,
        });
        setRecentDocs(docsRes.items);
        setRecentInquiries(recentInqRes.items);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCreateStaffUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreatingUser(true);
    setUserNotice(null);
    setError(null);
    try {
      const created = await adminCreateUser({
        email: newUserEmail.trim(),
        name: newUserName.trim(),
        password: newUserPassword,
        role: newUserRole,
      });
      setUserNotice(`已建立帳號 ${created.email} (${created.role})`);
      setNewUserEmail("");
      setNewUserName("");
      setNewUserPassword("");
      setShowUserModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user");
    } finally {
      setCreatingUser(false);
    }
  }

  return (
    <AdminShell
      titleZh="工作台總覽"
      titleEn="Overview"
      subtitle="管理產品目錄、香港項目案例、正式港幣報價單、客戶查詢及 AI 草擬助手"
      actions={
        <>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-3.5 py-2 text-xs font-semibold text-neutral-950 hover:bg-orange-400"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>新增產品 / New Product</span>
          </Link>
          <Link
            href="/admin/documents?new=1"
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-xs font-medium text-neutral-100 hover:border-orange-500/50 hover:bg-neutral-800"
          >
            <FileText className="h-3.5 w-3.5 text-orange-400" />
            <span>開新報價單 / New Quote</span>
          </Link>
          {me?.role === "ADMIN" && (
            <button
              type="button"
              onClick={() => setShowUserModal(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-xs font-medium text-neutral-100 hover:border-orange-500/50 hover:bg-neutral-800"
            >
              <UserPlus className="h-3.5 w-3.5 text-orange-400" />
              <span>新增員工帳號 / Add Staff</span>
            </button>
          )}
        </>
      }
    >
      {error && (
        <div className="mb-6 rounded-md border border-red-500/40 bg-red-950/60 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}
      {userNotice && (
        <div className="mb-6 rounded-md border border-orange-500/40 bg-orange-950/40 px-4 py-3 text-sm text-orange-200">
          {userNotice}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-neutral-400">
          <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
          <span>載入中 / Loading overview...</span>
        </div>
      ) : (
        <div className="space-y-8">
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Link
              href="/admin/products"
              className="group rounded-xl border border-neutral-800 bg-neutral-900 p-5 transition-colors hover:border-orange-500/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-400">產品總數 / Products</span>
                <Package className="h-5 w-5 text-orange-400" />
              </div>
              <p className="mt-3 text-3xl font-semibold text-white">{counts.products}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs text-orange-400">
                <span>管理產品目錄</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>

            <Link
              href="/admin/cases"
              className="group rounded-xl border border-neutral-800 bg-neutral-900 p-5 transition-colors hover:border-orange-500/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-400">項目案例 / Case Studies</span>
                <Building2 className="h-5 w-5 text-orange-400" />
              </div>
              <p className="mt-3 text-3xl font-semibold text-white">{counts.cases}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs text-orange-400">
                <span>管理案例展示</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>

            <Link
              href="/admin/documents"
              className="group rounded-xl border border-neutral-800 bg-neutral-900 p-5 transition-colors hover:border-orange-500/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-400">單據總數 / Documents</span>
                <FileText className="h-5 w-5 text-orange-400" />
              </div>
              <p className="mt-3 text-3xl font-semibold text-white">{counts.documents}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs text-orange-400">
                <span>SQ / INV / REC &amp; PDF</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>

            <Link
              href="/admin/inquiries"
              className="group rounded-xl border border-neutral-800 bg-neutral-900 p-5 transition-colors hover:border-orange-500/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-400">待處理查詢 / New Inquiries</span>
                <MessageSquare className="h-5 w-5 text-orange-400" />
              </div>
              <p className="mt-3 text-3xl font-semibold text-orange-400">{counts.newInquiries}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs text-orange-400">
                <span>查看官網報價查詢</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>
          </div>

          {/* AI Shortcut Banner */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-orange-500/30 bg-gradient-to-r from-neutral-900 to-orange-950/30 p-6 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-400">
                <Sparkles className="h-4 w-4" />
                <span>AI 助手工作台 / AI Workbench</span>
              </div>
              <h2 className="mt-1 text-base font-semibold text-white">
                上載產品相片／粵語語音或客戶 RFQ PDF，快速生成結構化草稿
              </h2>
              <p className="mt-1 text-xs text-neutral-400">
                AI 只協助提取規格與項目清單；所有價錢與合計由系統以港仙整數精確計算。
              </p>
            </div>
            <Link
              href="/admin/ai"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-orange-500 px-4 py-2.5 text-xs font-semibold text-neutral-950 hover:bg-orange-400"
            >
              <span>開啟 AI 工作台 / Open AI Workbench</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Recent Documents & Inquiries */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <h2 className="text-sm font-semibold text-white">
                  最近單據 / Recent Documents
                </h2>
                <Link
                  href="/admin/documents"
                  className="text-xs font-medium text-orange-400 hover:underline"
                >
                  全部 / View All
                </Link>
              </div>
              {recentDocs.length === 0 ? (
                <p className="py-6 text-center text-xs text-neutral-500">暫無單據記錄</p>
              ) : (
                <ul className="divide-y divide-neutral-800">
                  {recentDocs.map((doc) => (
                    <li key={doc.id} className="flex items-center justify-between py-3 text-xs">
                      <div className="min-w-0 pr-3">
                        <p className="font-mono font-semibold text-white">{doc.docNumber}</p>
                        <p className="truncate text-neutral-400">{doc.customerName}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-semibold text-orange-400">
                          {formatHkdFromCents(doc.totalCents)}
                        </p>
                        <span className="inline-block rounded bg-neutral-800 px-2 py-0.5 text-[10px] text-neutral-300">
                          {doc.status}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <h2 className="text-sm font-semibold text-white">
                  最新客戶查詢 / Recent Inquiries
                </h2>
                <Link
                  href="/admin/inquiries"
                  className="text-xs font-medium text-orange-400 hover:underline"
                >
                  全部 / View All
                </Link>
              </div>
              {recentInquiries.length === 0 ? (
                <p className="py-6 text-center text-xs text-neutral-500">暫無客戶查詢</p>
              ) : (
                <ul className="divide-y divide-neutral-800">
                  {recentInquiries.map((inq) => (
                    <li key={inq.id} className="flex items-center justify-between py-3 text-xs">
                      <div className="min-w-0 pr-3">
                        <p className="font-semibold text-white">
                          {inq.companyName || inq.contactName}
                        </p>
                        <p className="truncate text-neutral-400">{inq.message}</p>
                      </div>
                      <span className="shrink-0 rounded border border-orange-500/30 bg-orange-500/15 px-2 py-0.5 text-[10px] font-medium text-orange-400">
                        {inq.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}

      {/* Add Staff User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-neutral-800 bg-neutral-900 p-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h2 className="text-base font-semibold text-white">
                新增員工帳號 / Create Staff Account
              </h2>
              <button
                type="button"
                onClick={() => setShowUserModal(false)}
                className="rounded p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateStaffUser} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-300">姓名 / Name</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-300">電郵 / Email</label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-300">
                  密碼 / Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-300">權限 / Role</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as "STAFF" | "ADMIN")}
                  className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                >
                  <option value="STAFF">STAFF</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="rounded-md border border-neutral-700 bg-neutral-950 px-4 py-2 text-xs font-medium text-neutral-300 hover:bg-neutral-800"
                >
                  取消 / Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="rounded-md bg-orange-500 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-orange-400 disabled:opacity-60"
                >
                  {creatingUser ? "建立中..." : "確認建立 / Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
