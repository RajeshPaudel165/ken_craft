import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  bigserial,
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

// ---------- enums ----------
export const accountStatus = pgEnum("account_status", ["pending", "approved", "declined"]);
export const paymentTerm = pgEnum("payment_term", ["net30", "net45", "cod"]);
export const productStatus = pgEnum("product_status", ["draft", "published"]);
export const orderStatus = pgEnum("order_status", ["submitted", "acknowledged", "printed", "cancelled"]);
export const roleName = pgEnum("role_name", ["manager", "account", "catalog", "order"]);

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

// ---------- sign-in (Better Auth) ----------
// Tables Better Auth reads and writes. Field names follow Better Auth's model
// (user, session, account, verification); the auth_ prefix keeps them apart from
// business tables. A buyer_user row links to auth_user once the buyer registers.
export const authUser = pgTable("auth_user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const authSession = pgTable(
  "auth_session",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => authUser.id, { onDelete: "cascade" }),
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("auth_session_user_idx").on(t.userId)],
);

// One row per sign-in method: "credential" (email + password hash) or an OAuth provider.
export const authAccount = pgTable(
  "auth_account",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => authUser.id, { onDelete: "cascade" }),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("auth_account_user_idx").on(t.userId)],
);

export const authVerification = pgTable(
  "auth_verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("auth_verification_identifier_idx").on(t.identifier)],
);

// ---------- staff ----------
export const role = pgTable("role", {
  id: id(),
  name: roleName("name").notNull().unique(),
});

export const staffUser = pgTable("staff_user", {
  id: id(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  roleId: uuid("role_id")
    .notNull()
    .references(() => role.id), // one role each
  active: boolean("active").notNull().default(true),
  createdAt: createdAt(),
});

// ---------- buyers ----------
export const buyerAccount = pgTable("buyer_account", {
  id: id(),
  companyName: text("company_name").notNull(),
  phone: text("phone"),
  taxId: text("tax_id"),
  mailingList: boolean("mailing_list").notNull().default(false),
  status: accountStatus("status").notNull().default("pending"),
  allowedTerms: paymentTerm("allowed_terms").array().notNull().default(sql`'{}'::payment_term[]`),
  approvedBy: uuid("approved_by").references(() => staffUser.id),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  declineReason: text("decline_reason"),
  createdAt: createdAt(),
});

export const buyerUser = pgTable(
  "buyer_user",
  {
    id: id(),
    buyerAccountId: uuid("buyer_account_id")
      .notNull()
      .references(() => buyerAccount.id),
    // The sign-in identity. Unique: one auth user belongs to at most one buyer account.
    authUserId: text("auth_user_id")
      .unique()
      .references(() => authUser.id, { onDelete: "set null" }),
    email: text("email").notNull().unique(),
    name: text("name").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("buyer_user_account_idx").on(t.buyerAccountId)],
);

export const resaleCertificate = pgTable("resale_certificate", {
  id: id(),
  buyerAccountId: uuid("buyer_account_id")
    .notNull()
    .references(() => buyerAccount.id),
  // Random object key in the PRIVATE bucket. Never the original file name.
  storageKey: text("storage_key").notNull().unique(),
  contentType: text("content_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  uploadedAt: timestamp("uploaded_at", { withTimezone: true }).notNull().defaultNow(),
});

export const address = pgTable(
  "address",
  {
    id: id(),
    buyerAccountId: uuid("buyer_account_id")
      .notNull()
      .references(() => buyerAccount.id),
    label: text("label"),
    line1: text("line1").notNull(),
    line2: text("line2"),
    city: text("city").notNull(),
    state: text("state").notNull(),
    postalCode: text("postal_code").notNull(),
    country: text("country").notNull().default("US"),
    isDefault: boolean("is_default").notNull().default(false),
  },
  (t) => [index("address_account_idx").on(t.buyerAccountId)],
);

// ---------- catalog ----------
export const department = pgTable(
  "department",
  {
    id: id(),
    parentId: uuid("parent_id").references((): AnyPgColumn => department.id),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("department_parent_idx").on(t.parentId)],
);

export const collection = pgTable("collection", {
  id: id(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const product = pgTable(
  "product",
  {
    id: id(),
    styleNumber: text("style_number").notNull().unique(),
    name: text("name").notNull(),
    description: text("description"),
    departmentId: uuid("department_id").references(() => department.id),
    // Placeholder drawing used until real product photos are uploaded.
    art: text("art").notNull().default("ring"),
    status: productStatus("status").notNull().default("draft"),
    // New arrivals are a flag on the product, not their own table.
    isNewArrival: boolean("is_new_arrival").notNull().default(false),
    newArrivalAt: timestamp("new_arrival_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("product_department_idx").on(t.departmentId),
    index("product_status_idx").on(t.status),
  ],
);

export const productCollection = pgTable(
  "product_collection",
  {
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    collectionId: uuid("collection_id")
      .notNull()
      .references(() => collection.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.productId, t.collectionId] })],
);

// The SKU. Carts and orders always point here, never at the product.
export const variant = pgTable(
  "variant",
  {
    id: id(),
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    sku: text("sku").notNull().unique(),
    size: text("size"),
    stone: text("stone"),
    finish: text("finish"),
    wholesalePrice: numeric("wholesale_price", { precision: 10, scale: 2 }).notNull(),
    active: boolean("active").notNull().default(true),
  },
  (t) => [
    index("variant_product_idx").on(t.productId),
    check("variant_price_positive", sql`${t.wholesalePrice} >= 0`),
  ],
);

export const productImage = pgTable(
  "product_image",
  {
    id: id(),
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    storageKey: text("storage_key").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    crop: jsonb("crop").$type<{ x: number; y: number; width: number; height: number } | null>(),
  },
  (t) => [index("product_image_product_idx").on(t.productId, t.sortOrder)],
);

// ---------- cart ----------
export const cart = pgTable("cart", {
  id: id(),
  buyerUserId: uuid("buyer_user_id")
    .notNull()
    .unique() // one per buyer_user
    .references(() => buyerUser.id),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const cartItem = pgTable(
  "cart_item",
  {
    id: id(),
    cartId: uuid("cart_id")
      .notNull()
      .references(() => cart.id, { onDelete: "cascade" }),
    variantId: uuid("variant_id")
      .notNull()
      .references(() => variant.id),
    qty: integer("qty").notNull(),
  },
  (t) => [
    unique("cart_item_cart_variant").on(t.cartId, t.variantId),
    check("cart_item_qty_positive", sql`${t.qty} > 0`),
  ],
);

// ---------- orders ----------
export const orders = pgTable(
  "orders",
  {
    id: id(),
    orderNumber: bigserial("order_number", { mode: "number" }).notNull().unique(),
    buyerAccountId: uuid("buyer_account_id")
      .notNull()
      .references(() => buyerAccount.id),
    placedBy: uuid("placed_by")
      .notNull()
      .references(() => buyerUser.id),
    paymentTerm: paymentTerm("payment_term").notNull(),
    // Copied at checkout so later address edits never change an old order.
    shipTo: jsonb("ship_to")
      .$type<{
        line1: string;
        line2?: string | null;
        city: string;
        state: string;
        postalCode: string;
        country: string;
      }>()
      .notNull(),
    status: orderStatus("status").notNull().default("submitted"),
    subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
    poNumber: text("po_number"),
    notes: text("notes"),
    printedBy: uuid("printed_by").references(() => staffUser.id),
    printedAt: timestamp("printed_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("orders_account_idx").on(t.buyerAccountId, t.createdAt)],
);

export const orderItem = pgTable(
  "order_item",
  {
    id: id(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    variantId: uuid("variant_id")
      .notNull()
      .references(() => variant.id),
    skuSnapshot: text("sku_snapshot").notNull(),
    nameSnapshot: text("name_snapshot").notNull(),
    unitPriceSnapshot: numeric("unit_price_snapshot", { precision: 10, scale: 2 }).notNull(),
    qty: integer("qty").notNull(),
  },
  (t) => [
    index("order_item_order_idx").on(t.orderId),
    check("order_item_qty_positive", sql`${t.qty} > 0`),
  ],
);

// ---------- audit ----------
// Append-only: UPDATE and DELETE are blocked by a trigger (see custom migration).
export const auditLog = pgTable(
  "audit_log",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    staffUserId: uuid("staff_user_id").references(() => staffUser.id),
    // Who acted, as text. Staff sign in from the STAFF_USERS list, which has no
    // staff_user row yet, so their email is kept here.
    actorEmail: text("actor_email"),
    action: text("action").notNull(),
    recordType: text("record_type").notNull(),
    recordId: text("record_id").notNull(),
    details: jsonb("details"),
    createdAt: createdAt(),
  },
  (t) => [index("audit_log_record_idx").on(t.recordType, t.recordId)],
);
