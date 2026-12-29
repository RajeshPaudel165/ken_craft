import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  bigserial,
  boolean,
  check,
  customType,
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

// ---------- staff ----------
export const role = pgTable("role", {
  id: id(),
  name: roleName("name").notNull().unique(),
});

export const staffUser = pgTable("staff_user", {
  id: id(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  roleId: uuid("role_id").references(() => role.id), // one role each; none until approved
  passwordHash: text("password_hash"),
  active: boolean("active").notNull().default(true),
  createdAt: createdAt(),
});

// Wrong-password lockout, shared by every server.
export const signInAttempt = pgTable("sign_in_attempt", {
  key: text("key").primaryKey(), // email and IP address
  failures: integer("failures").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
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
    email: text("email").notNull().unique(),
    name: text("name").notNull(),
    passwordHash: text("password_hash"),
    notifyShipping: boolean("notify_shipping").notNull().default(true),
    defaultTerm: paymentTerm("default_term"),
    // Sessions started before this are signed out.
    passwordChangedAt: timestamp("password_changed_at", { withTimezone: true }),
    // One-time reset link: only a hash of its token is kept.
    resetHash: text("reset_hash").unique(),
    resetExpiresAt: timestamp("reset_expires_at", { withTimezone: true }),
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
    status: productStatus("status").notNull().default("draft"),
    // "staff": managed in the admin site. "sample": a copy of a file product, kept so
    // carts and orders have something to point at; never listed in the catalog.
    source: text("source").notNull().default("sample"),
    departmentSlug: text("department_slug"),
    collectionSlugs: text("collection_slugs").array().notNull().default(sql`'{}'::text[]`),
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
    height: text("height"),
    weight: text("weight"),
    dimensions: text("dimensions"),
    itemFields: jsonb("item_fields").$type<Record<string, string>>(),
    inventory: integer("inventory"),
    wholesalePrice: numeric("wholesale_price", { precision: 10, scale: 2 }).notNull(),
    active: boolean("active").notNull().default(true),
    availability: text("availability").notNull().default("in"), // "in", "made" (to order) or "out"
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
    printedBy: uuid("printed_by").references(() => staffUser.id),
    printedAt: timestamp("printed_at", { withTimezone: true }),
    // Given to the customer at checkout; the courier's own number is added on shipping.
    trackingId: text("tracking_id").unique(),
    poNumber: text("po_number"),
    notes: text("notes"),
    staffNote: text("staff_note"), // from KenCraft, shown to the customer
    carrier: text("carrier"),
    carrierTracking: text("carrier_tracking"),
    shippedAt: timestamp("shipped_at", { withTimezone: true }),
    confirmationEmailedAt: timestamp("confirmation_emailed_at", { withTimezone: true }),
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
    action: text("action").notNull(),
    recordType: text("record_type").notNull(),
    recordId: text("record_id").notNull(),
    details: jsonb("details"),
    createdAt: createdAt(),
  },
  (t) => [index("audit_log_record_idx").on(t.recordType, t.recordId)],
);

// ---------- uploads and messages ----------
const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });

// Uploaded files. "product" photos are public; "certificate" files are only ever
// served to account staff.
export const storedFile = pgTable("stored_file", {
  key: text("key").primaryKey(), // random, never the original file name
  kind: text("kind").notNull(),
  contentType: text("content_type").notNull(),
  bytes: bytea("bytes").notNull(),
  createdAt: createdAt(),
});

export const message = pgTable("message", {
  id: id(),
  kind: text("kind").notNull(), // "contact" or "reset"
  name: text("name"),
  email: text("email").notNull(),
  body: text("body"),
  createdAt: createdAt(),
  handledAt: timestamp("handled_at", { withTimezone: true }),
});

// Styles saved for later. Holds the style number, so sample products work too.
export const favorite = pgTable(
  "favorite",
  {
    buyerUserId: uuid("buyer_user_id")
      .notNull()
      .references(() => buyerUser.id, { onDelete: "cascade" }),
    style: text("style").notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.buyerUserId, t.style] })],
);
