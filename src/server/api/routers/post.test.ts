import { beforeEach, describe, expect, it, vi } from "vitest";

// Drives the real postRouter through a caller with the drizzle layer mocked;
// no database is touched.
vi.mock("@/server/db", () => ({ getDb: () => ({}) }));

const { postRouter } = await import("./post");

const findFirst = vi.fn();

const caller = () =>
  postRouter.createCaller({
    db: { query: { posts: { findFirst } } },
    headers: new Headers(),
  } as never);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("postRouter.hello", () => {
  it("greets the supplied text", async () => {
    await expect(caller().hello({ text: "world" })).resolves.toEqual({
      greeting: "Hello world",
    });
  });

  it("rejects a missing text field", async () => {
    await expect(caller().hello({} as never)).rejects.toThrow();
  });
});

describe("postRouter.getLatest", () => {
  it("returns the newest post", async () => {
    const post = { id: 1, name: "newest", createdAt: new Date("2024-09-11") };
    findFirst.mockResolvedValue(post);
    await expect(caller().getLatest()).resolves.toEqual(post);
    expect(findFirst).toHaveBeenCalledOnce();
  });

  it("returns undefined when there are no posts", async () => {
    findFirst.mockResolvedValue(undefined);
    await expect(caller().getLatest()).resolves.toBeUndefined();
  });
});

describe("postRouter", () => {
  it("exposes no public write procedure", () => {
    expect(Object.keys(postRouter._def.procedures).sort()).toEqual([
      "getLatest",
      "hello",
    ]);
  });
});
