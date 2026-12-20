export const REPO_URL =
  "https://github.com/whoisjordangarcia/personal-website-nextjs";

export type GitInfo = {
  branch: string;
  /** Pull request number on preview deployments. */
  pr?: number;
  /** Short commit SHA of the deployment. */
  sha?: string;
};

/**
 * Builds the status-line git segment from the deploy's git env vars (set by
 * the deploy job, declared in cloudflare.config.ts): previews show their PR,
 * production its commit. Locally none are set, so it falls back to "main".
 */
export function gitInfoFrom(env: {
  GIT_COMMIT_REF?: string;
  GIT_COMMIT_SHA?: string;
  GIT_PULL_REQUEST_ID?: string;
}): GitInfo {
  const pr = Number(env.GIT_PULL_REQUEST_ID);
  return {
    branch: env.GIT_COMMIT_REF ?? "main",
    pr: Number.isInteger(pr) && pr > 0 ? pr : undefined,
    sha: env.GIT_COMMIT_SHA?.slice(0, 7),
  };
}
