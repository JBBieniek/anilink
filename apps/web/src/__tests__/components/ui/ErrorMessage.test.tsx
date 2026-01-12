import { render, screen, fireEvent } from "@testing-library/react";
import { ErrorMessage, PageError, EmptyState } from "@/components/ui/ErrorMessage";

describe("ErrorMessage", () => {
  it("should render error message", () => {
    render(<ErrorMessage message="Something went wrong" />);
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
  });

  it("should render default title", () => {
    render(<ErrorMessage message="Error occurred" />);
    expect(screen.getByText("Error")).toBeInTheDocument();
  });

  it("should render custom title", () => {
    render(<ErrorMessage title="Custom Error" message="Error occurred" />);
    expect(screen.getByText("Custom Error")).toBeInTheDocument();
  });

  it("should have alert role", () => {
    render(<ErrorMessage message="Error" />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("should render retry button when onRetry is provided", () => {
    const handleRetry = jest.fn();
    render(<ErrorMessage message="Error" onRetry={handleRetry} />);
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("should not render retry button when onRetry is not provided", () => {
    render(<ErrorMessage message="Error" />);
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  it("should call onRetry when button is clicked", () => {
    const handleRetry = jest.fn();
    render(<ErrorMessage message="Error" onRetry={handleRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  it("should apply custom className", () => {
    render(<ErrorMessage message="Error" className="custom-error" />);
    expect(screen.getByRole("alert")).toHaveClass("custom-error");
  });

  it("should apply error styling classes", () => {
    render(<ErrorMessage message="Error" />);
    expect(screen.getByRole("alert")).toHaveClass("bg-red-50", "border", "border-red-200");
  });
});

describe("PageError", () => {
  it("should render error message", () => {
    render(<PageError message="Page failed to load" />);
    expect(screen.getByText("Page failed to load")).toBeInTheDocument();
  });

  it("should render 'Something went wrong' title", () => {
    render(<PageError message="Error" />);
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
  });

  it("should render retry button when onRetry is provided", () => {
    const handleRetry = jest.fn();
    render(<PageError message="Error" onRetry={handleRetry} />);
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("should not render retry button when onRetry is not provided", () => {
    render(<PageError message="Error" />);
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  it("should call onRetry when button is clicked", () => {
    const handleRetry = jest.fn();
    render(<PageError message="Error" onRetry={handleRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  it("should have centered layout with min-height", () => {
    const { container } = render(<PageError message="Error" />);
    expect(container.firstChild).toHaveClass("flex", "items-center", "justify-center", "min-h-[400px]");
  });
});

describe("EmptyState", () => {
  it("should render title", () => {
    render(<EmptyState title="No Results" message="Try a different search" />);
    expect(screen.getByText("No Results")).toBeInTheDocument();
  });

  it("should render message", () => {
    render(<EmptyState title="Empty" message="No items found" />);
    expect(screen.getByText("No items found")).toBeInTheDocument();
  });

  it("should render icon when provided", () => {
    render(
      <EmptyState
        title="Empty"
        message="No items"
        icon={<span data-testid="custom-icon">Icon</span>}
      />
    );
    expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
  });

  it("should not render icon container when icon not provided", () => {
    const { container } = render(<EmptyState title="Empty" message="No items" />);
    expect(container.querySelector(".mx-auto.h-12.w-12")).not.toBeInTheDocument();
  });

  it("should render action when provided", () => {
    render(
      <EmptyState
        title="Empty"
        message="No items"
        action={<button>Add Item</button>}
      />
    );
    expect(screen.getByRole("button", { name: "Add Item" })).toBeInTheDocument();
  });

  it("should not render action container when action not provided", () => {
    const { container } = render(<EmptyState title="Empty" message="No items" />);
    // Check there's no extra div after the message
    const messagePara = screen.getByText("No items");
    expect(messagePara.nextElementSibling).toBeNull();
  });

  it("should have centered text layout", () => {
    const { container } = render(<EmptyState title="Empty" message="No items" />);
    expect(container.firstChild).toHaveClass("text-center", "py-12");
  });
});
