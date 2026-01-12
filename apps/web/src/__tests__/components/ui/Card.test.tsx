import { render, screen, fireEvent } from "@testing-library/react";
import { Card, CardHeader, CardBody, CardFooter } from "@/components/ui/Card";

describe("Card", () => {
  it("should render children", () => {
    render(<Card>Card Content</Card>);
    expect(screen.getByText("Card Content")).toBeInTheDocument();
  });

  it("should apply base classes", () => {
    const { container } = render(<Card>Content</Card>);
    expect(container.firstChild).toHaveClass(
      "bg-white",
      "rounded-lg",
      "border",
      "border-gray-200"
    );
  });

  it("should apply hover classes when hoverable", () => {
    const { container } = render(<Card hoverable>Content</Card>);
    expect(container.firstChild).toHaveClass(
      "hover:shadow-md",
      "hover:border-gray-300",
      "cursor-pointer"
    );
  });

  it("should not apply hover classes by default", () => {
    const { container } = render(<Card>Content</Card>);
    expect(container.firstChild).not.toHaveClass("cursor-pointer");
  });

  it("should apply custom className", () => {
    const { container } = render(<Card className="custom-class">Content</Card>);
    expect(container.firstChild).toHaveClass("custom-class");
  });

  it("should handle onClick", () => {
    const handleClick = jest.fn();
    render(<Card onClick={handleClick}>Click me</Card>);
    fireEvent.click(screen.getByText("Click me"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("should have button role when onClick is provided", () => {
    const handleClick = jest.fn();
    render(<Card onClick={handleClick}>Clickable</Card>);
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("should be focusable when onClick is provided", () => {
    const handleClick = jest.fn();
    const { container } = render(<Card onClick={handleClick}>Focusable</Card>);
    expect(container.firstChild).toHaveAttribute("tabIndex", "0");
  });

  it("should trigger onClick on Enter key", () => {
    const handleClick = jest.fn();
    render(<Card onClick={handleClick}>Press Enter</Card>);
    fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("should trigger onClick on Space key", () => {
    const handleClick = jest.fn();
    render(<Card onClick={handleClick}>Press Space</Card>);
    fireEvent.keyDown(screen.getByRole("button"), { key: " " });
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});

describe("CardHeader", () => {
  it("should render children", () => {
    render(<CardHeader>Header Content</CardHeader>);
    expect(screen.getByText("Header Content")).toBeInTheDocument();
  });

  it("should apply base classes", () => {
    const { container } = render(<CardHeader>Header</CardHeader>);
    expect(container.firstChild).toHaveClass("px-4", "py-3", "border-b", "border-gray-100");
  });

  it("should apply custom className", () => {
    const { container } = render(<CardHeader className="custom-header">Header</CardHeader>);
    expect(container.firstChild).toHaveClass("custom-header");
  });
});

describe("CardBody", () => {
  it("should render children", () => {
    render(<CardBody>Body Content</CardBody>);
    expect(screen.getByText("Body Content")).toBeInTheDocument();
  });

  it("should apply base classes", () => {
    const { container } = render(<CardBody>Body</CardBody>);
    expect(container.firstChild).toHaveClass("p-4");
  });

  it("should apply custom className", () => {
    const { container } = render(<CardBody className="custom-body">Body</CardBody>);
    expect(container.firstChild).toHaveClass("custom-body");
  });
});

describe("CardFooter", () => {
  it("should render children", () => {
    render(<CardFooter>Footer Content</CardFooter>);
    expect(screen.getByText("Footer Content")).toBeInTheDocument();
  });

  it("should apply base classes", () => {
    const { container } = render(<CardFooter>Footer</CardFooter>);
    expect(container.firstChild).toHaveClass(
      "px-4",
      "py-3",
      "border-t",
      "border-gray-100",
      "bg-gray-50"
    );
  });

  it("should apply custom className", () => {
    const { container } = render(<CardFooter className="custom-footer">Footer</CardFooter>);
    expect(container.firstChild).toHaveClass("custom-footer");
  });
});
