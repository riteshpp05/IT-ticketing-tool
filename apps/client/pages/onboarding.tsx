import { useRouter } from "next/router";
import { getCookie } from "cookies-next";
import Link from "next/link";
import { useUser } from "../store/session";
import { LifeBuoy, BookOpen, Layers, ArrowRight } from "lucide-react";

export default function Onboarding() {
  const router = useRouter();
  const { user } = useUser();

  async function updateFirstLogin() {
    if (!user?.id) return;
    await fetch(`/api/v1/auth/user/${user.id}/first-login`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getCookie("session")}`,
      },
    })
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          router.push("/");
        }
      });
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl rounded-2xl max-w-2xl w-full p-8 space-y-6">
        <div className="flex items-center space-x-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <img
            src="/logo.svg"
            alt="ServiceHub"
            className="w-12 h-12 shrink-0"
          />
          <div>
            <h1 className="text-xl text-slate-900 dark:text-slate-100 font-bold">
              Welcome to ServiceHub
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Your internal IT helpdesk — raise tickets, track requests, and get help fast.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start space-x-4 bg-slate-50/50 dark:bg-slate-800/30">
            <div className="p-2.5 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
              <LifeBuoy className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">Service Requests & Incident Management</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Report IT issues, request workstation assets, ERP/SAP access, or network configuration. Track SLA compliance and resolution updates in real time.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start space-x-4 bg-slate-50/50 dark:bg-slate-800/30">
            <div className="p-2.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">Self-Service Knowledge Base</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Access step-by-step guides for VPN configuration, Microsoft 365 MFA onboarding, printer setup, and enterprise software access.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start space-x-4 bg-slate-50/50 dark:bg-slate-800/30">
            <div className="p-2.5 rounded-lg bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400">
              <Layers className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">Corporate IT Catalog</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Standardized service offerings with approval workflows for rapid onboarding, equipment provisioning, and security compliance.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500">
            Internal IT Helpline: ext. 4400 | it-support@servicehub.local
          </span>
          <button
            className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 text-sm font-semibold rounded-lg shadow-sm transition"
            onClick={() => updateFirstLogin()}
          >
            <span>Proceed to ServiceHub</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
