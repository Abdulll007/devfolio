import {
  pgTable, text, integer, timestamp,
  boolean, pgEnum, index
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";

// ─── Enums ───────────────────────────────────────────
export const themeEnum = pgEnum("theme", ["light", "dark", "system"]);
export const layoutEnum = pgEnum("layout", ["classic", "minimal", "card"]);

// ─── Users ───────────────────────────────────────────
export const users = pgTable("users", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified"),
  image: text("image"),

  // Public profile fields
  username: text("username").unique(),         // devfolio.com/username
  bio: text("bio"),
  headline: text("headline"),                  // e.g. "Full Stack Developer"
  location: text("location"),
  website: text("website"),
  avatarUrl: text("avatar_url"),

  // GitHub
  githubUsername: text("github_username"),
  githubAccessToken: text("github_access_token"),

  // Theme
  accentColor: text("accent_color").default("#7c3aed"),
  theme: themeEnum("theme").default("system"),
  layout: layoutEnum("layout").default("classic"),

  // Flags
  isPublic: boolean("is_public").default(true),
  onboardingDone: boolean("onboarding_done").default(false),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ─── Links (link-in-bio) ──────────────────────────────
export const links = pgTable("links", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  url: text("url").notNull(),
  icon: text("icon").default("🔗"),             // emoji or icon name
  isActive: boolean("is_active").default(true),
  order: integer("order").default(0),
  clicks: integer("clicks").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// ─── Projects ────────────────────────────────────────
export const projects = pgTable("projects", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  url: text("url"),
  repoUrl: text("repo_url"),
  imageUrl: text("image_url"),
  tags: text("tags").array().default([]),       // ["React", "TypeScript"]
  featured: boolean("featured").default(false),
  order: integer("order").default(0),
  // GitHub repo data (auto-filled)
  githubRepo: text("github_repo"),
  stars: integer("stars").default(0),
  forks: integer("forks").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// ─── Skills ──────────────────────────────────────────
export const skills = pgTable("skills", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  category: text("category").default("Other"),  // "Frontend", "Backend", etc.
  order: integer("order").default(0),
});

// ─── Analytics ───────────────────────────────────────
export const pageViews = pgTable("page_views", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  profileUserId: text("profile_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  visitorIp: text("visitor_ip"),
  referrer: text("referrer"),
  userAgent: text("user_agent"),
  country: text("country"),
  createdAt: timestamp("created_at").defaultNow(),
}, (t) => [index("page_views_profile_idx").on(t.profileUserId)]);

export const linkClicks = pgTable("link_clicks", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  linkId: text("link_id").notNull().references(() => links.id, { onDelete: "cascade" }),
  profileUserId: text("profile_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  visitorIp: text("visitor_ip"),
  createdAt: timestamp("created_at").defaultNow(),
}, (t) => [index("link_clicks_link_idx").on(t.linkId)]);

// ─── Auth tables ──────────────────────────────────────
export const accounts = pgTable("accounts", {
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("provider_account_id").notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: text("token_type"),
  scope: text("scope"),
  id_token: text("id_token"),
  session_state: text("session_state"),
});

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires").notNull(),
});

// ─── Relations ────────────────────────────────────────
export const usersRelations = relations(users, ({ many }) => ({
  links: many(links),
  projects: many(projects),
  skills: many(skills),
  pageViews: many(pageViews),
}));

export const linksRelations = relations(links, ({ one, many }) => ({
  user: one(users, { fields: [links.userId], references: [users.id] }),
  clicks: many(linkClicks),
}));

export const projectsRelations = relations(projects, ({ one }) => ({
  user: one(users, { fields: [projects.userId], references: [users.id] }),
}));

export const skillsRelations = relations(skills, ({ one }) => ({
  user: one(users, { fields: [skills.userId], references: [users.id] }),
}));

export const pageViewsRelations = relations(pageViews, ({ one }) => ({
  profile: one(users, { fields: [pageViews.profileUserId], references: [users.id] }),
}));

export const linkClicksRelations = relations(linkClicks, ({ one }) => ({
  link: one(links, { fields: [linkClicks.linkId], references: [links.id] }),
  profile: one(users, { fields: [linkClicks.profileUserId], references: [users.id] }),
}));