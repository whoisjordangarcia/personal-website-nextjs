/**
 * Share-card and icon layouts for scripts/og/generate.tsx (Satori: every
 * box with several children needs display:flex). Catppuccin Mocha, Geist
 * Mono, and the agent-transcript look of the homepage. Key content is
 * centred so WhatsApp's square crop of the middle still reads.
 */
import type { ReactNode } from "react";

const c = {
  rosewater: "#f5e0dc",
  mauve: "#cba6f7",
  red: "#f38ba8",
  peach: "#fab387",
  yellow: "#f9e2af",
  green: "#a6e3a1",
  teal: "#94e2d5",
  blue: "#89b4fa",
  text: "#cdd6f4",
  subtext1: "#bac2de",
  subtext0: "#a6adc8",
  overlay0: "#6c7086",
  surface1: "#45475a",
  surface0: "#313244",
  base: "#1e1e2e",
  mantle: "#181825",
  crust: "#11111b",
};

function Chevron({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path
        d="M8 5l7 7-7 7"
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The ✻ spinner glyph of the agent skin. */
function Spark({ size }: { size: number }) {
  const spokes = [0, 45, 90, 135];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {spokes.map((deg) => (
        <path
          key={deg}
          d="M12 2.5v19"
          stroke={c.peach}
          strokeWidth={3.2}
          strokeLinecap="round"
          transform={`rotate(${deg} 12 12)`}
        />
      ))}
    </svg>
  );
}

function Dot({ color, size = 18 }: { color: string; size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size,
        backgroundColor: color,
      }}
    />
  );
}

/** The ❯ prompt of the agent skin as a highlighted user turn. */
function Prompt({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 22px 8px 14px",
        backgroundColor: c.surface0,
        color: c.text,
        fontSize: 28,
      }}
    >
      <Chevron size={26} color={c.overlay0} />
      {children}
    </div>
  );
}

function Footer({ name = true }: { name?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        fontSize: 24,
        color: c.overlay0,
      }}
    >
      <Spark size={24} />
      {name ? <span style={{ color: c.subtext1 }}>Jordan Garcia</span> : null}
      {name ? <span>·</span> : null}
      <span style={{ color: name ? c.overlay0 : c.subtext1 }}>
        jordangarcia.me
      </span>
    </div>
  );
}

function Frame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: c.crust,
        backgroundImage: `radial-gradient(circle at 18% 12%, rgba(203,166,247,0.22), rgba(17,17,27,0) 46%), radial-gradient(circle at 85% 92%, rgba(137,180,250,0.20), rgba(17,17,27,0) 48%)`,
        fontFamily: "Geist Mono",
      }}
    >
      <div
        style={{
          width: 1056,
          height: 534,
          display: "flex",
          flexDirection: "column",
          backgroundColor: c.base,
          border: `2px solid ${c.surface0}`,
          borderRadius: 26,
          overflow: "hidden",
          boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
        }}
      >
        <div
          style={{
            height: 58,
            display: "flex",
            alignItems: "center",
            padding: "0 26px",
            backgroundColor: c.mantle,
            borderBottom: `2px solid ${c.surface0}`,
            position: "relative",
          }}
        >
          <div style={{ display: "flex", gap: 12 }}>
            <Dot color={c.red} />
            <Dot color={c.yellow} />
            <Dot color={c.green} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              color: c.overlay0,
            }}
          >
            {title}
          </div>
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "40px 64px 34px",
            textAlign: "center",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function Middle({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
      }}
    >
      {children}
    </div>
  );
}

export function HomeCard({
  name,
  role,
  skills,
  place,
}: {
  name: string;
  role: string;
  skills: string;
  place: string;
}) {
  return (
    <Frame title="~/dev/jordangarcia.me">
      <Prompt>who is jordan?</Prompt>
      <Middle>
        <div
          style={{
            fontSize: 84,
            fontWeight: 700,
            color: c.text,
            letterSpacing: -3,
            lineHeight: 1,
          }}
        >
          {name}
        </div>
        <div style={{ fontSize: 36, color: c.mauve, fontWeight: 700 }}>
          {role}
        </div>
        <div style={{ fontSize: 28, color: c.blue }}>{skills}</div>
        <div style={{ fontSize: 24, color: c.subtext0 }}>{place}</div>
      </Middle>
      <Footer name={false} />
    </Frame>
  );
}

export function IndexCard({
  count,
  description,
}: {
  count: number;
  description: string;
}) {
  return (
    <Frame title="~/dev/jordangarcia.me/articles">
      <Prompt>ls articles/</Prompt>
      <Middle>
        <div
          style={{
            fontSize: 92,
            fontWeight: 700,
            color: c.text,
            letterSpacing: -3,
            lineHeight: 1,
          }}
        >
          Articles
        </div>
        <div
          style={{
            fontSize: 32,
            color: c.subtext1,
            maxWidth: 820,
            lineHeight: 1.35,
          }}
        >
          {description}
        </div>
        <div style={{ fontSize: 26, color: c.teal }}>
          {`${count} posts · by Jordan Garcia`}
        </div>
      </Middle>
      <Footer />
    </Frame>
  );
}

/** "Headline — Subline" titles become a headline and a subline. */
export function splitTitle(title: string): [string, string | null] {
  const i = title.indexOf(" — ");
  return i === -1 ? [title, null] : [title.slice(0, i), title.slice(i + 3)];
}

export function ArticleCard({
  title,
  date,
  readingTime,
  slug,
}: {
  title: string;
  date: string;
  readingTime: number;
  slug: string;
}) {
  const [head, sub] = splitTitle(title);
  const headSize = head.length <= 18 ? 78 : head.length <= 30 ? 62 : 54;
  return (
    <Frame title="~/dev/jordangarcia.me/articles">
      <Prompt>{`cat ${slug}.mdx`}</Prompt>
      <Middle>
        <div
          style={{
            fontSize: headSize,
            fontWeight: 700,
            color: c.text,
            letterSpacing: -2,
            lineHeight: 1.1,
            maxWidth: 940,
            justifyContent: "center",
            textAlign: "center",
            // Satori's balance mis-centres a single line; only wrap long ones.
            ...(head.length > 22 ? { textWrap: "balance" as const } : {}),
          }}
        >
          {head}
        </div>
        {sub ? (
          <div
            style={{
              fontSize: 32,
              color: c.mauve,
              maxWidth: 860,
              lineHeight: 1.3,
              textAlign: "center",
              ...(sub.length > 40 ? { textWrap: "balance" as const } : {}),
            }}
          >
            {sub}
          </div>
        ) : null}
        <div style={{ fontSize: 26, color: c.teal }}>
          {`${date} · ${readingTime} min read`}
        </div>
      </Middle>
      <Footer />
    </Frame>
  );
}

/** App icon: the site's terminal-prompt mark, full bleed (iOS rounds it). */
export function Icon({ size }: { size: number }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: c.base,
      }}
    >
      <svg width={size} height={size} viewBox="0 0 512 512">
        <path
          d="M168 184 L240 256 L168 328"
          fill="none"
          stroke={c.text}
          strokeWidth={36}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M272 328 H360"
          fill="none"
          stroke={c.mauve}
          strokeWidth={36}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
