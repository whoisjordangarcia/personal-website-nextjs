import React from "react";
import { REPO_URL, type GitInfo } from "@/lib/git-info";
import { profileLinks } from "../home/profile";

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

const SHORT: Record<string, string> = {
  email: "✉ email",
  github: "github",
  linkedin: "linkedin",
  x: "x",
  instagram: "instagram",
};

/** Profile links as a compact, wrapping row. */
export function LinksRow() {
  return (
    <nav
      aria-label="Links"
      className="flex flex-wrap items-center gap-y-1 text-xs text-(--ctp-overlay0)"
    >
      {profileLinks.map((l, i) => (
        <React.Fragment key={l.label}>
          {i > 0 && (
            <span aria-hidden className="px-1.5 text-(--ctp-surface2)">
              ·
            </span>
          )}
          <a
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex min-h-11 items-center text-(--ctp-rosewater) sm:min-h-0 ${linkCls}`}
          >
            {SHORT[l.label] ?? l.label}
          </a>
        </React.Fragment>
      ))}
    </nav>
  );
}
