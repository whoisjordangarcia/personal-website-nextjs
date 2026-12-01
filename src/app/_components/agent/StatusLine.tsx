import React from "react";
import { REPO_URL, type GitInfo } from "@/lib/git-info";

/** Padded divider: spacing lives here, so wrapped rows never touch. */
export function Sep() {
  return (
    <span aria-hidden className="px-1.5 text-(--ctp-surface2)">
      │
    </span>
  );
}

const linkCls = "hover:text-(--ctp-text) hover:underline underline-offset-2";

/** ⎇ branch, then PR #n (previews) or the short commit (production). */
export function GitSegments({ git }: { git: GitInfo }) {
  return (
    <>
      <a
        href={`${REPO_URL}/tree/${git.branch}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`text-(--ctp-mauve) ${linkCls}`}
      >
        ⎇ {git.branch}
      </a>
      {git.pr ? (
        <>
          <Sep />
          <a
            href={`${REPO_URL}/pull/${git.pr}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`text-(--ctp-green) ${linkCls}`}
          >
            PR #{git.pr}
          </a>
        </>
      ) : git.sha ? (
        <>
          <Sep />
          <a
            href={`${REPO_URL}/commit/${git.sha}`}
            target="_blank"
            rel="noopener noreferrer"
            className={linkCls}
          >
            @{git.sha}
          </a>
        </>
      ) : null}
    </>
  );
}
