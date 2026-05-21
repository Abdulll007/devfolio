import { auth } from "@/lib/auth";
import { db } from "@/db";
import { users, links, projects, skills, pageViews } from "@/db/schema";
import { eq, count, gte } from "drizzle-orm";
import { ExternalLink, Link2, FolderGit2, Cpu, Eye, ArrowRight } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const [user, linksCount, projectsCount, skillsCount, viewsCount] =
    await Promise.all([
      db.query.users.findFirst({ where: eq(users.id, session.user.id) }),
      db.select({ count: count() }).from(links).where(eq(links.userId, session.user.id)),
      db.select({ count: count() }).from(projects).where(eq(projects.userId, session.user.id)),
      db.select({ count: count() }).from(skills).where(eq(skills.userId, session.user.id)),
      db.select({ count: count() }).from(pageViews).where(
        eq(pageViews.profileUserId, session.user.id)
      ),
    ]);

  const stats = [
    { label: "Profile views", value: viewsCount[0].count, icon: Eye, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-900/20" },
    { label: "Links", value: linksCount[0].count, icon: Link2, color: "text-violet-600 dark:text-violet-400", bg: "bg-violet-50 dark:bg-violet-900/20" },
    { label: "Projects", value: projectsCount[0].count, icon: FolderGit2, color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-900/20" },
    { label: "Skills", value: skillsCount[0].count, icon: Cpu, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-50 dark:bg-orange-900/20" },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}! 👋
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Here's an overview of your DevFolio
          </p>
        </div>
        {user?.username && (
          <Link
            href={`/${user.username}`}
            target="_blank"
            className="hidden sm:flex items-center gap-2 text-sm font-medium text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 bg-violet-50 dark:bg-violet-900/20 px-4 py-2 rounded-xl border border-violet-100 dark:border-violet-800 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            View profile
          </Link>
        )}
      </div>

      {/* Profile URL Banner */}
      {user?.username && (
        <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl p-5 text-white">
          <p className="text-sm font-medium text-violet-200 mb-1">Your profile is live at</p>
          <div className="flex items-center justify-between gap-4">
            <p className="text-lg font-bold truncate">
              {process.env.NEXT_PUBLIC_APP_URL}/{user.username}
            </p>
            <Link
              href={`/${user.username}`}
              target="_blank"
              className="flex-shrink-0 flex items-center gap-1.5 bg-white/20 hover:bg-white/30 transition px-3 py-1.5 rounded-lg text-sm font-medium"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open
            </Link>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
              <div className={`w-9 h-9 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                <Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4">
          Quick actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { href: "/editor", icon: Link2, title: "Manage links", desc: "Add or reorder your links", color: "text-violet-600 dark:text-violet-400", bg: "bg-violet-50 dark:bg-violet-900/20" },
            { href: "/editor?tab=projects", icon: FolderGit2, title: "Add project", desc: "Showcase your work", color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-900/20" },
            { href: "/editor?tab=skills", icon: Cpu, title: "Add skills", desc: "Show your tech stack", color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-50 dark:bg-orange-900/20" },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center gap-4 bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 hover:border-violet-200 dark:hover:border-violet-800 transition-colors group"
              >
                <div className={`w-10 h-10 ${action.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-5 h-5 ${action.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{action.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{action.desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors flex-shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}