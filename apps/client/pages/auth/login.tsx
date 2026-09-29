import { toast } from "@/shadcn/hooks/use-toast";
import { setCookie } from "cookies-next";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export default function Login({}) {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("idle");
  const [auth, setAuth] = useState("oauth");
  const [url, setUrl] = useState("");

  async function postData() {
    try {
      await fetch(`/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
        .then((res) => res.json())
        .then(async (res) => {
          if (res.user) {
            setCookie("session", res.token);
            if (res.user.external_user) {
              router.push("/portal");
            } else {
              if (res.user.firstLogin) {
                router.push("/onboarding");
              } else {
                router.push("/");
              }
            }
          } else {
            toast({
              variant: "destructive",
              title: "Authentication Failed",
              description:
                "Invalid credentials. Please verify your email and password or contact IT Service Desk at it-support@abhiyanta.com.",
            });
          }
        });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Service Unavailable",
        description:
          "Unable to connect to Abhiyanta Identity Service. Please verify connection or reach out to internal IT support.",
      });
    }
  }

  async function oidcLogin() {
    await fetch(`/api/v1/auth/check`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.url) {
          setUrl(res.url);
        }
      });
  }

  useEffect(() => {
    oidcLogin();
  }, []);

  useEffect(() => {
    if (router.query.error) {
      toast({
        variant: "destructive",
        title: "Account Error - No Account Found",
        description:
          "It looks like you have tried to use SSO with an account that does not exist. Please try again or contact your admin to get you set up first.",
      });
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <img
          src="/abhiyanta-logo.svg"
          alt="Abhiyanta"
          className="mx-auto w-14 h-14 mb-4"
        />
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Abhiyanta ServiceHub
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          IT Service &amp; Request Portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-slate-900 py-8 px-6 shadow-sm border border-slate-200 dark:border-slate-800 rounded-xl sm:px-10">
          <div className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
              >
                Corporate Email Address
              </label>
              <div className="mt-1.5">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="employee@abhiyanta.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-3.5 py-2.5 border border-slate-300 dark:border-slate-700 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  onKeyPress={(event) => {
                    if (event.key === "Enter") {
                      postData();
                    }
                  }}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
              <div className="mt-1.5">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="password"
                  placeholder="••••••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3.5 py-2.5 border border-slate-300 dark:border-slate-700 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  onKeyPress={(event) => {
                    if (event.key === "Enter") {
                      postData();
                    }
                  }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Single Sign-On (Entra / SSO ready)
              </span>
              <Link
                href="/auth/forgot-password"
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Reset password?
              </Link>
            </div>

            <div className="flex flex-col space-y-3 pt-2">
              <button
                type="submit"
                onClick={postData}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 transition"
              >
                Sign In to ServiceHub
              </button>

              {url && (
                <button
                  type="button"
                  onClick={() => router.push(url)}
                  className="w-full flex justify-center py-2.5 px-4 border border-slate-300 dark:border-slate-700 rounded-lg shadow-sm text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 transition"
                >
                  Sign in with Microsoft 365 (SSO)
                </button>
              )}
            </div>

            <div className="mt-4 p-3 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 rounded-lg text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p className="font-semibold text-blue-700 dark:text-blue-400">Default Enterprise Accounts (Development):</p>
              <p>• Admin: <span className="font-mono text-slate-800 dark:text-slate-200">aarav.sharma@abhiyanta.com</span></p>
              <p>• Agent: <span className="font-mono text-slate-800 dark:text-slate-200">neha.patil@abhiyanta.com</span></p>
              <p>• Employee: <span className="font-mono text-slate-800 dark:text-slate-200">priya.kulkarni@abhiyanta.com</span></p>
              <p>• Password: <span className="font-mono text-slate-800 dark:text-slate-200">Abhiyanta@2026</span></p>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-slate-500">
          <p>© 2026 Abhiyanta India Solutions Pvt. Ltd. All rights reserved.</p>
          <p className="mt-1">Authorized internal personnel only.</p>
        </div>
      </div>
    </div>
  );
}

