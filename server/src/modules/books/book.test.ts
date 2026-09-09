import { describe, it, expect } from "bun:test";
import { treaty } from '@elysia/eden'
import { db } from "../../db/connection";
import { books, bookCategories } from "../../db/schema";
import { eq } from "drizzle-orm";
import { app } from '../../index'

const api = treaty(app)

describe("Books Module", () => {
    describe("GET /books", () => {
        it("should return list of books", async () => {
            const { status, data } = await api.books.get();

            expect(status).toBe(200);

            expect(data).toHaveProperty("data");

            expect(Array.isArray(data?.data)).toBe(true);
        });
    });

    describe("GET /books/:id", () => {
        it("should return book by id", async () => {
            const { status, data } = await api.books({ id: 1 }).get();

            expect(status).toBe(200);

            expect(data).toHaveProperty("data");

            expect(typeof data?.data).toBe("object");
        });

        it("should return 404 when book not found", async () => {
            const { status } = await api.books({ id: 99999999999 }).get();

            expect(status).toBe(404);
        });

        it("should return 400 when id is not a number", async () => {
            const { status } = await api.books({ id: "wrong" }).get();

            expect(status).toBe(400);
        });
    });

    describe("POST /books", () => {
        it("should create a new book", async () => {
            const { status, data } = await api.books.post({
                title: "The Great Gatsby",
                author: "F. Scott Fitzgerald",
                price: 10.99,
                stock: 10,
            });

            expect(status).toBe(201);

            expect(data).toHaveProperty("data");

            expect(typeof data?.data).toBe("object");
        });

        it("should return 400 when price is not a number", async () => {
            const { status, error } = await api.books.post({
                title: "The Great Gatsby",
                author: "F. Scott Fitzgerald",
                price: "wrong",
                stock: 10,
            });

            expect(status).toBe(400);

            expect(error).toBeTruthy();
        });
    });

    describe("PUT /books/:id", () => {
        it("should update a book", async () => {
            const { status, data } = await api.books({ id: 1 }).put({
                title: "The Great Gatsby",
                author: "F. Scott Fitzgerald",
                price: 10.99,
                stock: 10,
            });

            expect(status).toBe(200);

            expect(data).toHaveProperty("data");

            expect(typeof data?.data).toBe("object");
        });

        it("should return 400 when id is not a number", async () => {
            const { status } = await api.books({ id: "wrong" }).put({
                title: "The Great Gatsby",
                author: "F. Scott Fitzgerald",
                price: 10.99,
                stock: 10,
            });

            expect(status).toBe(400);
        });

        it("should return 404 when book not found", async () => {
            const { status } = await api.books({ id: 99999999999 }).put({
                title: "The Great Gatsby",
                author: "F. Scott Fitzgerald",
                price: 10.99,
                stock: 10,
            });

            expect(status).toBe(404);
        });

        it("should return 400 when price is not a number", async () => {
            const { status, error } = await api.books({ id: 1 }).put({
                title: "The Great Gatsby",
                author: "F. Scott Fitzgerald",
                price: "wrong",
                stock: 10,
            });

            expect(status).toBe(400);

            expect(error).toBeTruthy();
        });
    });

    describe("DELETE /books/:id", () => {
        it("should delete a book", async () => {
            const { status, data } = await api.books({ id: 1 }).delete();

            expect(status).toBe(200);

            expect(data).toHaveProperty("data");

            expect(typeof data?.data).toBe("object");
        });

        it("should return 404 when book not found", async () => {
            const { status } = await api.books({ id: 99999999999 }).delete();

            expect(status).toBe(404);
        });

        it("should return 400 when id is not a number", async () => {
            const { status } = await api.books({ id: "wrong" }).delete();

            expect(status).toBe(400);
        });
    });
});