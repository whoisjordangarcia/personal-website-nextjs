export const REPO_URL =
  "https://github.com/whoisjordangarcia/personal-website-nextjs";

export type GitInfo = {
  branch: string;
  /** Pull request number on Vercel preview deployments. */
  pr?: number;
  /** Short commit SHA of the deployment. */
  sha?: string;
};

/**
 * Builds the status-line git segment from Vercel's deployment env vars:
 * previews show their PR, production its commit. Locally none are set,
 * so it falls back to "main".
 */
export function gitInfoFrom(env: {
  VERCEL_GIT_COMMIT_REF?: string;
  VERCEL_GIT_COMMIT_SHA?: string;
  VERCEL_GIT_PULL_REQUEST_ID?: string;
}): GitInfo {
  const pr = Number(env.VERCEL_GIT_PULL_REQUEST_ID);
  return {
    branch: env.VERCEL_GIT_COMMIT_REF ?? "main",
    pr: Number.isInteger(pr) && pr > 0 ? pr : undefined,
    sha: env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7),
  };
}
