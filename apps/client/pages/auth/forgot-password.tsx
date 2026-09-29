import { toast } from "@/shadcn/hooks/use-toast";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";

export default function Login({}) {
  const router = useRouter();

  const [email, setEmail] = useState("");

  async function postData() {
    await fetch(`/api/v1/auth/password-reset`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, link: window.location.origin }),
    })
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {

          toast({
            variant: "default",
            title: "Success",
            description: "Password reset email is on its way.",
          });
          router.push("/auth/login");
        } else {
          toast({
            variant: "destructive",
            title: "Error", 
            description:
              "Unable to process password reset request. Please contact your IT administrator at it-support@abhiyanta.com.",
          });
        }
      });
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
          Reset Corporate Password
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email address
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm">
                <Link
                  href="/auth/login"
                  className="font-medium text-indigo-600 hover:text-indigo-500"
                >
                  Remember your password?
                </Link>
              </div>
            </div>

            <div>
              <button
                type="submit"
                onClick={postData}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Submit Request
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-slate-500">
          Need help? Contact{" "}
          <a href="mailto:it-support@abhiyanta.com" className="text-blue-600 hover:underline">
            it-support@abhiyanta.com
          </a>
        </div>
      </div>
    </div>
  );
}
