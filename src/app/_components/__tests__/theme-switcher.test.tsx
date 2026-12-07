import { fireEvent, render, screen, within } from "@testing-library/react";
import { useTheme } from "next-themes";
import { ThemeSwitcher } from "../theme-switcher";

jest.mock("next-themes", () => ({
  useTheme: jest.fn(),
}));

const setTheme = jest.fn();

/** The theme button. */
const button = () => screen.getByRole("button", { name: "Colour theme" });

/** The menu; it is always in the DOM. */
const menu = () => document.getElementById("theme-menu")!;

/** The menu's options, in order. */
const options = () => within(menu()).getAllByRole("menuitemradio");

describe("ThemeSwitcher", () => {
  beforeEach(() => {
    setTheme.mockClear();
    jest.mocked(useTheme).mockReturnValue({ theme: "dark", setTheme, themes: [] });
  });

  test("is one button that opens a menu of the three themes", () => {
    render(<ThemeSwitcher />);
    expect(button()).toHaveAttribute("aria-haspopup", "menu");
    expect(button()).toHaveAttribute("aria-expanded", "false");
    expect(button()).toHaveAttribute("aria-controls", "theme-menu");
    expect(menu()).not.toBeVisible();

    fireEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "true");
    expect(menu()).toBeVisible();
    expect(screen.getByRole("menu", { name: "Colour theme" })).toBe(menu());
    expect(options().map((option) => option.textContent)).toEqual(["Light", "System", "Dark"]);
  });

  test("checks the stored theme and puts focus on it when it opens", () => {
    render(<ThemeSwitcher />);
    fireEvent.click(button());
    const [light, system, dark] = options();
    expect(dark).toHaveAttribute("aria-checked", "true");
    expect(light).toHaveAttribute("aria-checked", "false");
    expect(system).toHaveAttribute("aria-checked", "false");
    expect(dark).toHaveFocus();
  });

  test("opens from the keyboard with Arrow Down", () => {
    render(<ThemeSwitcher />);
    fireEvent.keyDown(button(), { key: "ArrowDown" });
    expect(menu()).toBeVisible();
    expect(options()[2]).toHaveFocus();
  });

  test("moves between the options with the arrow keys, Home and End", () => {
    render(<ThemeSwitcher />);
    fireEvent.click(button());
    const [light, system, dark] = options();

    fireEvent.keyDown(dark, { key: "ArrowDown" });
    expect(light).toHaveFocus();
    fireEvent.keyDown(light, { key: "ArrowUp" });
    expect(dark).toHaveFocus();
    fireEvent.keyDown(dark, { key: "Home" });
    expect(light).toHaveFocus();
    fireEvent.keyDown(light, { key: "ArrowDown" });
    expect(system).toHaveFocus();
    fireEvent.keyDown(system, { key: "End" });
    expect(dark).toHaveFocus();
  });

  test("picking an option sets the theme, closes the menu and returns focus", () => {
    render(<ThemeSwitcher />);
    fireEvent.click(button());
    fireEvent.click(within(menu()).getByRole("menuitemradio", { name: "System" }));
    expect(setTheme).toHaveBeenCalledWith("system");
    expect(menu()).not.toBeVisible();
    expect(button()).toHaveFocus();
  });

  test("closes on Escape and puts focus back on the button", () => {
    render(<ThemeSwitcher />);
    fireEvent.click(button());
    fireEvent.keyDown(options()[2], { key: "Escape" });
    expect(menu()).not.toBeVisible();
    expect(button()).toHaveAttribute("aria-expanded", "false");
    expect(button()).toHaveFocus();
    expect(setTheme).not.toHaveBeenCalled();
  });

  test("closes on Tab, from the button", () => {
    render(<ThemeSwitcher />);
    fireEvent.click(button());
    fireEvent.keyDown(options()[2], { key: "Tab" });
    expect(menu()).not.toBeVisible();
    expect(button()).toHaveFocus();
  });

  test("closes when the pointer is pressed outside it", () => {
    render(
      <>
        <ThemeSwitcher />
        <p>Elsewhere</p>
      </>,
    );
    fireEvent.click(button());
    fireEvent.pointerDown(screen.getByText("Elsewhere"));
    expect(menu()).not.toBeVisible();
  });
});
