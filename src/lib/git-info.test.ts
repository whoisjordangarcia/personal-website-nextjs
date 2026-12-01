import { describe, it, expect } from "vitest";
import { gitInfoFrom } from "./git-info";

describe("gitInfoFrom", () => {
  it("falls back to main locally", () => {
    expect(gitInfoFrom({})).toEqual({
      branch: "main",
      pr: undefined,
      sha: undefined,
    });
  });

  it("reads a Vercel preview deployment", () => {
    expect(
      gitInfoFrom({
        VERCEL_GIT_COMMIT_REF: "feat/x",
        VERCEL_GIT_COMMIT_SHA: "0123456789abcdef",
        VERCEL_GIT_PULL_REQUEST_ID: "31",
      }),
    ).toEqual({ branch: "feat/x", pr: 31, sha: "0123456" });
  });

  it("ignores an empty or junk PR id (production)", () => {
    expect(gitInfoFrom({ VERCEL_GIT_PULL_REQUEST_ID: "" }).pr).toBeUndefined();
    expect(
      gitInfoFrom({ VERCEL_GIT_PULL_REQUEST_ID: "abc" }).pr,
    ).toBeUndefined();
  });
});
