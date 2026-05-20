import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/db";
import { users, accounts, sessions } from "@/db/schema";
import { eq } from "drizzle-orm";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
  }),
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
      authorization: {
        params: {
          // Request GitHub username + repo access
          scope: "read:user user:email public_repo",
        },
      },
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      session.user.id = user.id;

      // Check if onboarding is done
      const dbUser = await db.query.users.findFirst({
        where: eq(users.id, user.id),
      });
      session.user.onboardingDone = dbUser?.onboardingDone ?? false;
      session.user.username = dbUser?.username ?? null;

      return session;
    },
  },
  events: {
    // Auto-fill GitHub username when user signs in
    async signIn({ user, account, profile }) {
      if (account?.provider === "github" && profile?.login) {
        await db
          .update(users)
          .set({
            githubUsername: profile.login as string,
            githubAccessToken: account.access_token ?? null,
            avatarUrl: (profile.avatar_url as string) ?? null,
          })
          .where(eq(users.id, user.id!));
      }
    },
  },
  pages: {
    signIn: "/login",
  },
});