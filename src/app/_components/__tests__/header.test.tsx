import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { usePathname } from "next/navigation";
import Header from "../header";

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(),
}));

/** The mobile menu toggle, found by its current accessible name. */
const toggle = (name: "Open main menu" | "Close main menu") => screen.getByRole("button", { name });

/** The mobile menu container; it is always in the DOM. */
const mobileMenu = () => document.getElementById("mobile-menu")!;

/** The floating pill: the element around the site name. */
const pill = () => screen.getByRole("link", { name: "RSG-Belgium" }).parentElement!;

/** Sets the page's scroll position and lets the header measure it. */
async function scrollTo(y: number) {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  await act(async () => {
    window.dispatchEvent(new Event("scroll"));
    await new Promise((resolve) => requestAnimationFrame(resolve));
  });
}

describe("Header", () => {
  beforeEach(() => {
    jest.mocked(usePathname).mockReturnValue("/news/2026-05-15-some-post");
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  });

  afterEach(() => {
    document.querySelectorAll("[data-nav-ground]").forEach((element) => element.remove());
  });

  test("links the site name, with the mark beside it, to the homepage", () => {
    render(<Header />);
    const home = screen.getByRole("link", { name: "RSG-Belgium" });
    expect(home).toHaveAttribute("href", "/");
    expect(home.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  });

  test("marks the current section in the navigation", () => {
    render(<Header />);
    const desktopNav = screen.getAllByRole("navigation", { name: "Main" })[0];
    const news = within(desktopNav).getByRole("link", { name: "News" });
    expect(news).toHaveAttribute("aria-current", "page");
    expect(within(desktopNav).getByRole("link", { name: "About" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(within(desktopNav).getByRole("link", { name: "Join Discord" })).toHaveAttribute(
      "href",
      "/discord",
    );
  });

  test("renders the theme switcher once", () => {
    render(<Header />);
    expect(screen.getAllByRole("button", { name: "Colour theme" })).toHaveLength(1);
  });

  describe("pill", () => {
    test("takes the page look on a page without a hero card", () => {
      render(<Header />);
      expect(pill()).toHaveAttribute("data-ground", "page");
      expect(pill()).not.toHaveAttribute("data-tight");
    });

    test("takes the card look while the hero card is under it, and tightens on scroll", async () => {
      const card = document.createElement("div");
      card.setAttribute("data-nav-ground", "card");
      let cardBottom = 800;
      card.getBoundingClientRect = () => ({ bottom: cardBottom }) as DOMRect;
      document.body.append(card);

      render(<Header />);
      expect(pill()).toHaveAttribute("data-ground", "card");

      cardBottom = -100;
      await scrollTo(900);
      await waitFor(() => expect(pill()).toHaveAttribute("data-ground", "page"));
      expect(pill()).toHaveAttribute("data-tight");

      cardBottom = 800;
      await scrollTo(0);
      await waitFor(() => expect(pill()).toHaveAttribute("data-ground", "card"));
      expect(pill()).not.toHaveAttribute("data-tight");
    });

    test("takes the page look while the phone sheet is open", () => {
      const card = document.createElement("div");
      card.setAttribute("data-nav-ground", "card");
      card.getBoundingClientRect = () => ({ bottom: 800 }) as DOMRect;
      document.body.append(card);

      render(<Header />);
      fireEvent.click(toggle("Open main menu"));
      expect(pill()).toHaveAttribute("data-ground", "page");
    });
  });

  test('lists "Sponsor us" in both menus, after the main sections, in pastel green', () => {
    render(<Header />);
    for (const nav of screen.getAllByRole("navigation", { name: "Main" })) {
      const links = within(nav).getAllByRole("link");
      expect(links.map((link) => link.getAttribute("href"))).toEqual([
        "/about",
        "/news",
        "/organization",
        "/contact",
        "/sponsor",
        "/discord",
      ]);
      expect(links[4]).toHaveTextContent("Sponsor us");
      expect(links[4].className).toMatch(/sponsor/i);
    }
  });

  test('marks "Sponsor us" as the current page on the Sponsor page, still in green', () => {
    jest.mocked(usePathname).mockReturnValue("/sponsor");
    render(<Header />);
    const desktopNav = screen.getAllByRole("navigation", { name: "Main" })[0];
    const sponsor = within(desktopNav).getByRole("link", { name: "Sponsor us" });
    expect(sponsor).toHaveAttribute("aria-current", "page");
    expect(sponsor).toHaveClass("sponsor");
  });

  describe("mobile menu", () => {
    test("is a closed disclosure that stays in the DOM", () => {
      render(<Header />);
      const button = toggle("Open main menu");
      expect(button).toHaveAttribute("aria-expanded", "false");
      expect(button).toHaveAttribute("aria-controls", "mobile-menu");
      expect(mobileMenu()).toBeInTheDocument();
      expect(mobileMenu()).not.toBeVisible();
    });

    test("opens and closes with the toggle, updating aria-expanded and the label", () => {
      render(<Header />);
      fireEvent.click(toggle("Open main menu"));
      expect(toggle("Close main menu")).toHaveAttribute("aria-expanded", "true");
      expect(mobileMenu()).toBeVisible();

      fireEvent.click(toggle("Close main menu"));
      expect(toggle("Open main menu")).toHaveAttribute("aria-expanded", "false");
      expect(mobileMenu()).not.toBeVisible();
    });

    test("marks the current section and ends with Join Discord", () => {
      render(<Header />);
      fireEvent.click(toggle("Open main menu"));
      expect(within(mobileMenu()).getByRole("link", { name: "News" })).toHaveAttribute(
        "aria-current",
        "page",
      );
      const links = within(mobileMenu()).getAllByRole("link");
      expect(links.at(-1)).toHaveTextContent("Join Discord");
      expect(links.at(-1)).toHaveAttribute("href", "/discord");
    });

    test("closes on Escape and puts focus back on the toggle", () => {
      render(<Header />);
      fireEvent.click(toggle("Open main menu"));
      within(mobileMenu()).getByRole("link", { name: "About" }).focus();

      fireEvent.keyDown(document, { key: "Escape" });

      expect(mobileMenu()).not.toBeVisible();
      expect(toggle("Open main menu")).toHaveFocus();
    });

    test("ignores other keys", () => {
      render(<Header />);
      fireEvent.click(toggle("Open main menu"));
      fireEvent.keyDown(document, { key: "Enter" });
      expect(mobileMenu()).toBeVisible();
    });

    test("leaves an Escape to the theme menu when that is open on top of it", () => {
      render(<Header />);
      fireEvent.click(toggle("Open main menu"));
      fireEvent.click(screen.getByRole("button", { name: "Colour theme" }));
      const themeMenu = screen.getByRole("menu", { name: "Colour theme" });

      fireEvent.keyDown(within(themeMenu).getAllByRole("menuitemradio")[0], { key: "Escape" });
      expect(themeMenu).not.toBeVisible();
      expect(mobileMenu()).toBeVisible();

      fireEvent.keyDown(document, { key: "Escape" });
      expect(mobileMenu()).not.toBeVisible();
      expect(toggle("Open main menu")).toHaveFocus();
    });

    test("closes when a link in it is clicked", () => {
      render(<Header />);
      fireEvent.click(toggle("Open main menu"));
      const about = within(mobileMenu()).getByRole("link", { name: "About" });
      about.addEventListener("click", (event) => event.preventDefault());
      fireEvent.click(about);
      expect(mobileMenu()).not.toBeVisible();
    });

    test("closes when the page changes", () => {
      const { rerender } = render(<Header />);
      fireEvent.click(toggle("Open main menu"));
      expect(mobileMenu()).toBeVisible();

      jest.mocked(usePathname).mockReturnValue("/about");
      act(() => rerender(<Header />));
      expect(mobileMenu()).not.toBeVisible();
    });

    test("makes the page behind it inert and still while it is open", () => {
      const { container } = render(
        <>
          <Header />
          <main>Page</main>
          <footer>Footer</footer>
        </>,
      );
      const main = container.querySelector("main")!;
      const footer = container.querySelector("footer")!;

      fireEvent.click(toggle("Open main menu"));
      expect(main).toHaveAttribute("inert");
      expect(footer).toHaveAttribute("inert");
      expect(document.documentElement.style.overflow).toBe("hidden");

      fireEvent.click(toggle("Close main menu"));
      expect(main).not.toHaveAttribute("inert");
      expect(footer).not.toHaveAttribute("inert");
      expect(document.documentElement.style.overflow).toBe("");
    });
  });
});
