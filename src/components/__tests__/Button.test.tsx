import { fireEvent, render, screen } from "@testing-library/react";
import Button from "../Button";

describe("Button", () => {
  test('renders a <button type="button"> without href', () => {
    render(<Button>Click me</Button>);
    const button = screen.getByRole("button", { name: "Click me" });
    expect(button.tagName).toBe("BUTTON");
    expect(button).toHaveAttribute("type", "button");
  });

  test("renders a link with href", () => {
    render(<Button href="/discord">Join Discord</Button>);
    expect(screen.getByRole("link", { name: "Join Discord" })).toHaveAttribute("href", "/discord");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  test("opens another website in a new tab and says so", () => {
    render(<Button href="https://discord.gg/example">Join Discord</Button>);
    const link = screen.getByRole("link", { name: "Join Discord (opens in a new tab)" });
    expect(link).toHaveAttribute("href", "https://discord.gg/example");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveClass("button-primary");
  });

  test("uses the primary variant and the medium size by default", () => {
    render(<Button>Default</Button>);
    const button = screen.getByRole("button", { name: "Default" });
    expect(button).toHaveClass("button-primary", "rounded-full", "min-h-12", "text-[0.9375rem]");
  });

  test.each([
    ["primary", "button-primary"],
    ["secondary", "button-secondary"],
    ["outline", "button-outline"],
    ["inverse", "button-inverse"],
    ["paper", "button-paper"],
  ] as const)("variant %s uses the theme-aware .%s class", (variant, className) => {
    render(<Button variant={variant}>Variant</Button>);
    expect(screen.getByRole("button", { name: "Variant" })).toHaveClass(className);
  });

  test("the inverse variant is frosted glass", () => {
    render(<Button variant="inverse">Glass</Button>);
    expect(screen.getByRole("button", { name: "Glass" })).toHaveClass("button-inverse", "frost");
  });

  test.each([
    ["sm", ["min-h-10", "px-4", "text-sm"]],
    ["lg", ["min-h-14", "px-7", "text-base"]],
  ] as const)("size %s", (size, classes) => {
    render(<Button size={size}>Sized</Button>);
    expect(screen.getByRole("button", { name: "Sized" })).toHaveClass(...classes);
  });

  test("adds a custom className to the variant classes", () => {
    render(<Button className="w-full">Wide</Button>);
    expect(screen.getByRole("button", { name: "Wide" })).toHaveClass("w-full", "button-primary");
  });

  test("passes other props to the button", () => {
    const onClick = jest.fn();
    render(
      <Button disabled onClick={onClick}>
        Disabled
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Disabled" });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  test("passes onClick to the link", () => {
    const onClick = jest.fn((event: React.MouseEvent) => event.preventDefault());
    render(
      <Button href="/discord" onClick={onClick}>
        Join Discord
      </Button>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Join Discord" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
