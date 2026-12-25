import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, vi } from "vitest";

/**
 * Runs a file's tests on a fake clock, so a wait inside a component (like the
 * agent's one second of "thinking") passes at once instead of in real time.
 * `findBy*` and `waitFor` move the clock forward while they wait.
 */
export function useFakeClock() {
  beforeEach(() => {
    vi.useFakeTimers();
    // Testing Library only knows how to move Jest's clock.
    vi.stubGlobal("jest", {
      advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms),
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
}

/** `userEvent.setup()` for tests on the fake clock. */
export const setupUser = () =>
  userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
