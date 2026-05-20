import { signIn } from "@/lib/auth";
import {  Code2, Zap, Globe } from "lucide-react";
import { LuGithub } from "react-icons/lu";
export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-violet-950 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

        {/* Left — Branding */}
        <div className="hidden md:block space-y-8">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-200 dark:shadow-violet-900/30">
                <Code2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">DevFolio</span>
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white leading-tight">
              Your developer
              <span className="text-violet-600 dark:text-violet-400"> identity</span>,
              <br />all in one link.
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-4 leading-relaxed">
              Build a stunning portfolio page, showcase your GitHub projects, and share all your links — in minutes.
            </p>
          </div>

          {/* Feature pills */}
          <div className="space-y-3">
            {[
              { icon: LuGithub, text: "Auto-sync your GitHub repos and stats" },
              { icon: Zap, text: "Live profile with drag & drop editor" },
              { icon: Globe, text: "Share as devfolio.com/yourusername" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                <div className="w-8 h-8 bg-violet-100 dark:bg-violet-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                </div>
                {text}
              </div>
            ))}
          </div>
        </div>

        {/* Right — Auth Card */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm p-8">

          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 md:hidden">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
              <Code2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 dark:text-white">DevFolio</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Get started</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
              Free forever. No credit card required.
            </p>
          </div>

          {/* GitHub Sign In */}
          <form
            action={async () => {
              "use server";
              await signIn("github", { redirectTo: "/onboarding" });
            }}
          >
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-3.5 px-4 rounded-xl hover:bg-gray-700 dark:hover:bg-gray-100 transition-colors font-semibold text-sm shadow-sm"
            >
              <LuGithub className="w-5 h-5" />
              Continue with GitHub
            </button>
          </form>

          <div className="mt-6 p-4 bg-violet-50 dark:bg-violet-900/20 rounded-xl border border-violet-100 dark:border-violet-800">
            <p className="text-xs text-violet-700 dark:text-violet-300 leading-relaxed">
              <span className="font-semibold">Why GitHub?</span> We use your GitHub profile to auto-populate your portfolio with repos, contribution stats, and your profile picture.
            </p>
          </div>

          <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-6">
            By signing in you agree to our Terms of Service
          </p>
        </div>
      </div>
    </div>
  );
}