import { afterEach, describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import HomeVariant from "./HomeVariant";

afterEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
});

const renderHome = () =>
  render(
    <HomeVariant
      agent={<p>agent skin</p>}
      opencode={<p>opencode skin</p>}
      articles={[]}
      git={{ branch: "main" }}
    />,
  );

describe("HomeVariant", () => {
  it("starts on the agent skin even if opencode was saved before", () => {
    window.localStorage.setItem("home-ui", "opencode");
    renderHome();
    expect(screen.getByText("agent skin")).toBeInTheDocument();
    expect(window.localStorage.getItem("home-ui")).toBeNull();
  });

  it("opens the opencode skin from ?ui=opencode", () => {
    window.history.replaceState(null, "", "/?ui=opencode");
    renderHome();
    expect(screen.getByText("opencode skin")).toBeInTheDocument();
  });

  it("ignores an unknown ?ui=", () => {
    window.history.replaceState(null, "", "/?ui=nope");
    renderHome();
    expect(screen.getByText("agent skin")).toBeInTheDocument();
  });
});
