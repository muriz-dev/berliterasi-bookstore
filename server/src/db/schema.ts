import { sql } from "drizzle-orm";
import {
	check,
	integer,
	numeric,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { uuidv7 } from "uuidv7";

const id = () =>
	text("id")
		.primaryKey()
		.$defaultFn(() => uuidv7());
const createdAt = () =>
	integer("created_at", { mode: "timestamp_ms" })
		.default(sql`(unixepoch() * 1000)`)
		.notNull();
const updatedAt = () =>
	integer("updated_at", { mode: "timestamp_ms" })
		.default(sql`(unixepoch() * 1000)`)
		.$onUpdate(() => new Date())
		.notNull();

export const users = sqliteTable("users", {
	id: id(),
	name: text("name", { length: 255 }).notNull(),
	email: text("email", { length: 255 }).notNull().unique(),
	passwordHash: text("password_hash", { length: 255 }).notNull(),
	gender: text("gender", { enum: ["MALE", "FEMALE"] }).notNull(),
	phoneNumber: text("phone_number", { length: 30 }).notNull(),
	address: text("address").notNull(),
	profilePicture: text("profile_picture", { length: 500 }),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});

export const bookCategories = sqliteTable("book_categories", {
	id: id(),
	name: text("name", { length: 100 }).notNull().unique(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});

export const books = sqliteTable(
	"books",
	{
		id: id(),
		isbn: text("isbn", { length: 20 }).notNull().unique(),
		title: text("title", { length: 255 }).notNull(),
		description: text("description").notNull(),
		author: text("author", { length: 255 }).notNull(),
		publisher: text("publisher", { length: 255 }).notNull(),
		publishDate: text("publish_date").notNull(),
		language: text("language", { length: 50 }).notNull(),
		pages: integer("pages").notNull(),
		cover: text("cover", { length: 500 }).notNull(),
		categoryId: text("category_id").references(() => bookCategories.id, {
			onDelete: "set null",
		}),
		price: numeric("price").notNull(),
		discount: numeric("discount").default("0").notNull(),
		stock: integer("stock").default(0).notNull(),
		createdAt: createdAt(),
		updatedAt: updatedAt(),
	},
	(table) => [
		check("books_discount_check", sql`${table.discount} >= 0`),
		check("books_stock_check", sql`${table.stock} >= 0`),
		check("books_price_check", sql`${table.price} > 0`),
		check("books_discount_percentage_check", sql`${table.discount} <= 100`),
	],
);

export const bookmarks = sqliteTable(
	"bookmarks",
	{
		id: id(),
		userId: text("user_id")
			.references(() => users.id, { onDelete: "cascade" })
			.notNull(),
		bookId: text("book_id")
			.references(() => books.id, { onDelete: "cascade" })
			.notNull(),
		createdAt: createdAt(),
	},
	(table) => [
		uniqueIndex("bookmarks_user_book_unique").on(table.userId, table.bookId),
	],
);

export const reviews = sqliteTable(
	"reviews",
	{
		id: id(),
		userId: text("user_id")
			.references(() => users.id, { onDelete: "cascade" })
			.notNull(),
		bookId: text("book_id")
			.references(() => books.id, { onDelete: "cascade" })
			.notNull(),
		rating: integer("rating").notNull(),
		description: text("description").notNull(),
		likeCount: integer("like_count").default(0).notNull(),
		createdAt: createdAt(),
		updatedAt: updatedAt(),
	},
	(table) => [
		check("reviews_rating_check", sql`${table.rating} BETWEEN 1 AND 5`),
		uniqueIndex("reviews_user_book_unique").on(table.userId, table.bookId),
	],
);

export const carts = sqliteTable(
	"carts",
	{
		id: id(),
		userId: text("user_id")
			.references(() => users.id, { onDelete: "cascade" })
			.notNull(),
		bookId: text("book_id")
			.references(() => books.id, { onDelete: "cascade" })
			.notNull(),
		quantity: integer("quantity").default(1).notNull(),
		createdAt: createdAt(),
		updatedAt: updatedAt(),
	},
	(table) => [
		check("carts_quantity_check", sql`${table.quantity} > 0`),
		uniqueIndex("carts_user_book_unique").on(table.userId, table.bookId),
	],
);

export const paymentMethods = sqliteTable("payment_methods", {
	id: id(),
	code: text("code", { length: 50 }).notNull().unique(),
	name: text("name", { length: 100 }).notNull(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});

export const voucherTypes = sqliteTable("voucher_types", {
	id: id(),
	name: text("name", { length: 100 }).notNull().unique(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});

export const vouchers = sqliteTable(
	"vouchers",
	{
		id: id(),
		code: text("code", { length: 50 }).notNull().unique(),
		title: text("title", { length: 255 }).notNull(),
		description: text("description").notNull(),
		voucherTypeId: text("voucher_type_id").references(() => voucherTypes.id, {
			onDelete: "restrict",
		}),
		discountType: text("discount_type", {
			enum: ["FIXED", "PERCENTAGE"],
		}).notNull(),
		discountValue: numeric("discount_value").notNull(),
		maxDiscount: numeric("max_discount"),
		minTransaction: numeric("min_transaction").default("0").notNull(),
		startDate: integer("start_date", { mode: "timestamp_ms" }).notNull(),
		endDate: integer("end_date", { mode: "timestamp_ms" }).notNull(),
		createdAt: createdAt(),
		updatedAt: updatedAt(),
	},
	(table) => [
		check("vouchers_discount_value_check", sql`${table.discountValue} > 0`),
		check("vouchers_min_transaction_check", sql`${table.minTransaction} >= 0`),
		check("vouchers_max_discount_check", sql`${table.maxDiscount} >= 0`),
		check(
			"vouchers_start_date_check",
			sql`${table.startDate} < ${table.endDate}`,
		),
	],
);

export const transactionHistories = sqliteTable(
	"transaction_histories",
	{
		id: id(),
		code: text("code", { length: 50 }).notNull().unique(),
		userId: text("user_id")
			.references(() => users.id, { onDelete: "restrict" })
			.notNull(),
		paymentMethodId: text("payment_method_id")
			.references(() => paymentMethods.id, { onDelete: "restrict" })
			.notNull(),
		voucherId: text("voucher_id").references(() => vouchers.id, {
			onDelete: "set null",
		}),
		userName: text("user_name", { length: 255 }).notNull(),
		phoneNumber: text("phone_number", { length: 30 }).notNull(),
		address: text("address").notNull(),
		subtotal: numeric("subtotal").notNull(),
		totalDiscount: numeric("total_discount").default("0").notNull(),
		totalAmount: numeric("total_amount").notNull(),
		status: text("status", { enum: ["PENDING", "PAID", "CANCELLED"] })
			.default("PENDING")
			.notNull(),
		createdAt: createdAt(),
		updatedAt: updatedAt(),
		paidAt: integer("paid_at", { mode: "timestamp_ms" }),
	},
	(table) => [
		check("transaction_histories_subtotal_check", sql`${table.subtotal} > 0`),
		check(
			"transaction_histories_total_discount_check",
			sql`${table.totalDiscount} >= 0`,
		),
		check(
			"transaction_histories_total_amount_check",
			sql`${table.totalAmount} > 0`,
		),
	],
);

export const transactionDetails = sqliteTable(
	"transaction_details",
	{
		id: id(),
		transactionHistoryId: text("transaction_history_id")
			.references(() => transactionHistories.id, { onDelete: "cascade" })
			.notNull(),
		bookId: text("book_id").references(() => books.id, {
			onDelete: "set null",
		}),
		bookIsbn: text("book_isbn", { length: 20 }).notNull(),
		bookTitle: text("book_title", { length: 255 }).notNull(),
		price: numeric("price").notNull(),
		discount: numeric("discount").default("0").notNull(),
		quantity: integer("quantity").notNull(),
		createdAt: createdAt(),
	},
	(table) => [
		check("transaction_details_quantity_check", sql`${table.quantity} > 0`),
		check("transaction_details_discount_check", sql`${table.discount} >= 0`),
		check("transaction_details_price_check", sql`${table.price} > 0`),
	],
);
