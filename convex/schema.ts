import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkUserId: v.string(),
    primaryEmail: v.optional(v.string()),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    username: v.optional(v.string()),
  }).index("by_clerk_user_id", ["clerkUserId"]),

  organizations: defineTable({
    clerkOrgId: v.string(),
    name: v.string(),
    slug: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  }).index("by_clerk_org_id", ["clerkOrgId"]),

  organizationMembers: defineTable({
    clerkMembershipId: v.string(),
    clerkOrgId: v.string(),
    clerkUserId: v.string(),
    role: v.string(),
  })
    .index("by_clerk_membership_id", ["clerkMembershipId"])
    .index("by_org_and_user", ["clerkOrgId", "clerkUserId"])
    .index("by_clerk_user_id", ["clerkUserId"])
    .index("by_clerk_org_id", ["clerkOrgId"]),
});
