import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { Analytics } from "./Analytics";

// Its own file: the real next/script renders nothing, so its attributes can't be read.
vi.mock("next/script", () => ({
  default: (props: Record<string, string>) => (
    <div data-testid="tally" data-domains={props["data-domains"]} />
  ),
}));

it("only counts visits to the real domain", () => {
  render(<Analytics />);
  expect(screen.getByTestId("tally")).toHaveAttribute(
    "data-domains",
    "jordangarcia.me",
  );
});
