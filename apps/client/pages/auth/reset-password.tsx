import { toast } from "@/shadcn/hooks/use-toast";
import { useRouter } from "next/router";
import { useState } from "react";

export default function Login({}) {
  const router = useRouter();

  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [view, setView] = useState("code");

  async function sendCode() {
    await fetch(`/api/v1/auth/password-reset/code`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, uuid: router.query.token }),
    })
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          toast({
            variant: "default",
            title: "Success",
            description: "A password reset email is on its way.",
          });
          setView("password");
        } else {
          toast({
            variant: "destructive",
            title: "Error",
            description:
              "There was an error with this request, please try again. If this issue persists, please contact support via the discord.",
          });
        }
      });
  }

  async function updatPassword() {
    if (password.length < 1) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Password cannot be empty.",
      });
    } else {
      await fetch(`/api/v1/auth/password-reset/password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, password }),
      })
        .then((res) => res.json())
        .then((res) => {
          if (res.success) {
            toast({
              variant: "default",
              title: "Success",
              description: "Password updated successfully.",
            });
            router.push("/auth/login");
          } else {
            toast({
              variant: "destructive",
              title: "Error",
              description:
                "Unable to reset password. Please reach out to your IT administrator at it-support@abhiyanta.com.",
            });
          }
        });
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-bold text-2xl tracking-wider mb-4">
          A
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Abhiyanta ServiceHub
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Set New Account Password
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-slate-900 py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-slate-200 dark:border-slate-800">
          <div className="space-y-4">
            {view === "code" ? (
              <>
                <div>
                  <label
                    htmlFor="text"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Verification Code
                  </label>
                  <div className="mt-1">
                    <input
                      id="text"
                      name="text"
                      type="text"
                      autoComplete="off"
                      required
                      onChange={(e) => setCode(e.target.value)}
                      className="appearance-none block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-600 focus:border-blue-600 sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    onClick={sendCode}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
                  >
                    Verify Code
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="text"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    New Password
                  </label>
                  <div className="mt-1">
                    <input
                      id="text"
                      name="text"
                      type="password"
                      autoComplete="off"
                      required
                      onChange={(e) => setPassword(e.target.value)}
                      className="appearance-none block w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-600 focus:border-blue-600 sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    onClick={updatPassword}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
                  >
                    Save New Password
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-8 text-center flex flex-col space-y-1 text-xs text-slate-500">
          <span className="font-semibold text-slate-700 dark:text-slate-300">Abhiyanta India Solutions Pvt. Ltd.</span>
          <span>Enterprise IT Service Management System</span>
        </div>
      </div>
    </div>
  );
}
