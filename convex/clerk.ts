import { v } from "convex/values";
import { internalMutation } from "./_generated/server";

type UserLike = {
  id: string;
  primary_email_address_id?: string | null;
  email_addresses?: Array<{ id: string; email_address: string }>;
  first_name?: string | null;
  last_name?: string | null;
  image_url?: string;
  username?: string | null;
};

type OrgLike = {
  id: string;
  name: string;
  slug?: string;
  image_url?: string;
};

type DeletedLike = {
  id?: string;
};

type MembershipLike = {
  id: string;
  role: string;
  organization: OrgLike;
  public_user_data: { user_id: string };
};

function primaryEmail(user: UserLike): string | undefined {
  const primaryId = user.primary_email_address_id;
  if (!primaryId || !user.email_addresses) return undefined;
  const addr = user.email_addresses.find((e) => e.id === primaryId);
  return addr?.email_address;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : null;
}

function asUserLike(data: unknown): UserLike | null {
  const o = asRecord(data);
  if (!o || typeof o.id !== "string") return null;
  return data as UserLike;
}

function asOrgLike(data: unknown): OrgLike | null {
  const o = asRecord(data);
  if (!o || typeof o.id !== "string" || typeof o.name !== "string") return null;
  return data as OrgLike;
}

function asDeletedLike(data: unknown): DeletedLike | null {
  const o = asRecord(data);
  if (!o) return null;
  return data as DeletedLike;
}

function asMembershipLike(data: unknown): MembershipLike | null {
  const o = asRecord(data);
  if (!o || typeof o.id !== "string") return null;
  const org = o.organization;
  const pud = o.public_user_data;
  if (!org || typeof org !== "object") return null;
  const orgRec = org as Record<string, unknown>;
  if (typeof orgRec.id !== "string" || typeof orgRec.name !== "string")
    return null;
  if (!pud || typeof pud !== "object") return null;
  const pudRec = pud as Record<string, unknown>;
  if (typeof pudRec.user_id !== "string") return null;
  if (typeof o.role !== "string") return null;
  return data as MembershipLike;
}

export const eventHandler = internalMutation({
  args: {
    type: v.string(),
    data: v.any(),
  },
  handler: async (ctx, { type, data }) => {
    switch (type) {
      case "user.created":
      case "user.updated": {
        const user = asUserLike(data);
        if (!user) break;
        const existing = await ctx.db
          .query("users")
          .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", user.id))
          .unique();
        const row = {
          clerkUserId: user.id,
          primaryEmail: primaryEmail(user),
          firstName: user.first_name ?? undefined,
          lastName: user.last_name ?? undefined,
          imageUrl: user.image_url,
          username: user.username ?? undefined,
        };
        if (existing) await ctx.db.patch(existing._id, row);
        else await ctx.db.insert("users", row);
        break;
      }
      case "user.deleted": {
        const deleted = asDeletedLike(data);
        const id = deleted?.id;
        if (!id) break;
        const user = await ctx.db
          .query("users")
          .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", id))
          .unique();
        if (user) await ctx.db.delete(user._id);
        const memberships = await ctx.db
          .query("organizationMembers")
          .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", id))
          .collect();
        for (const m of memberships) await ctx.db.delete(m._id);
        break;
      }
      case "organization.created":
      case "organization.updated": {
        const org = asOrgLike(data);
        if (!org) break;
        const existing = await ctx.db
          .query("organizations")
          .withIndex("by_clerk_org_id", (q) => q.eq("clerkOrgId", org.id))
          .unique();
        const row = {
          clerkOrgId: org.id,
          name: org.name,
          slug: org.slug,
          imageUrl: org.image_url,
        };
        if (existing) await ctx.db.patch(existing._id, row);
        else await ctx.db.insert("organizations", row);
        break;
      }
      case "organization.deleted": {
        const deleted = asDeletedLike(data);
        const id = deleted?.id;
        if (!id) break;
        const org = await ctx.db
          .query("organizations")
          .withIndex("by_clerk_org_id", (q) => q.eq("clerkOrgId", id))
          .unique();
        if (org) await ctx.db.delete(org._id);
        const memberships = await ctx.db
          .query("organizationMembers")
          .withIndex("by_clerk_org_id", (q) => q.eq("clerkOrgId", id))
          .collect();
        for (const m of memberships) await ctx.db.delete(m._id);
        break;
      }
      case "organizationMembership.created":
      case "organizationMembership.updated": {
        const m = asMembershipLike(data);
        if (!m) break;
        const orgId = m.organization.id;
        const existing = await ctx.db
          .query("organizationMembers")
          .withIndex("by_clerk_membership_id", (q) =>
            q.eq("clerkMembershipId", m.id),
          )
          .unique();
        const row = {
          clerkMembershipId: m.id,
          clerkOrgId: orgId,
          clerkUserId: m.public_user_data.user_id,
          role: String(m.role),
        };
        if (existing) await ctx.db.patch(existing._id, row);
        else await ctx.db.insert("organizationMembers", row);
        break;
      }
      case "organizationMembership.deleted": {
        const deleted = asDeletedLike(data);
        const membershipId = deleted?.id;
        if (!membershipId) break;
        const existing = await ctx.db
          .query("organizationMembers")
          .withIndex("by_clerk_membership_id", (q) =>
            q.eq("clerkMembershipId", membershipId),
          )
          .unique();
        if (existing) await ctx.db.delete(existing._id);
        break;
      }
      default:
        break;
    }
  },
});
