import { act, render } from "@testing-library/react";
import RevealObserver from "../reveal-observer";

jest.mock("next/navigation", () => ({
  usePathname: () => "/news",
}));

/** The callback and the observed elements of the latest IntersectionObserver. */
let intersect: (entries: Partial<IntersectionObserverEntry>[]) => void;
let observed: Element[];

class FakeIntersectionObserver {
  constructor(callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
    intersect = callback;
    observed = [];
  }
  observe(element: Element) {
    observed.push(element);
  }
  unobserve(element: Element) {
    observed = observed.filter((el) => el !== element);
  }
  disconnect() {
    observed = [];
  }
}

/** Two blocks: one in view at load, one below the screen. */
function renderBlocks() {
  return render(
    <>
      <div data-testid="above" data-reveal="" />
      <div data-testid="below" data-reveal="" />
      <RevealObserver />
    </>,
  );
}

function mockMotionPreference(reduce: boolean) {
  window.matchMedia = jest.fn().mockReturnValue({ matches: reduce }) as typeof window.matchMedia;
}

beforeEach(() => {
  Object.assign(window, { IntersectionObserver: FakeIntersectionObserver, innerHeight: 800 });
  jest.useFakeTimers();
  // jsdom lays nothing out: put the second block below the 800px screen.
  jest.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLElement,
  ) {
    const top = this.dataset.testid === "below" ? 1200 : 100;
    return { top, left: 0, bottom: top + 100, right: 100, width: 100, height: 100 } as DOMRect;
  });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test("hides only the blocks below the screen, and reveals each as it comes into view", () => {
  mockMotionPreference(false);
  const { getByTestId } = renderBlocks();
  const above = getByTestId("above");
  const below = getByTestId("below");

  expect(above.dataset.reveal).toBe("done");
  expect(below.dataset.reveal).toBe("wait");
  expect(observed).toEqual([below]);

  act(() => intersect([{ target: below, isIntersecting: true }]));
  expect(below.dataset.reveal).toBe("in");
  expect(observed).toEqual([]);

  // At rest after the fade, so the block's own hover transitions aren't delayed.
  act(() => jest.runAllTimers());
  expect(below.dataset.reveal).toBe("done");
});

test("does nothing under reduced motion", () => {
  mockMotionPreference(true);
  const { getByTestId } = renderBlocks();
  expect(getByTestId("above").dataset.reveal).toBe("");
  expect(getByTestId("below").dataset.reveal).toBe("");
});
