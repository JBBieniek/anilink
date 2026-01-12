import { render, screen } from "@testing-library/react";
import { LoadingSpinner, PageLoading } from "@/components/ui/LoadingSpinner";

describe("LoadingSpinner", () => {
  it("should render spinner with role status", () => {
    render(<LoadingSpinner />);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("should have accessible label", () => {
    render(<LoadingSpinner />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-label", "Loading");
  });

  it("should apply md size classes by default", () => {
    render(<LoadingSpinner />);
    expect(screen.getByRole("status")).toHaveClass("h-8", "w-8");
  });

  it("should apply sm size classes", () => {
    render(<LoadingSpinner size="sm" />);
    expect(screen.getByRole("status")).toHaveClass("h-4", "w-4");
  });

  it("should apply lg size classes", () => {
    render(<LoadingSpinner size="lg" />);
    expect(screen.getByRole("status")).toHaveClass("h-12", "w-12");
  });

  it("should apply animate-spin class", () => {
    render(<LoadingSpinner />);
    expect(screen.getByRole("status")).toHaveClass("animate-spin");
  });

  it("should apply custom className to container", () => {
    const { container } = render(<LoadingSpinner className="custom-class" />);
    expect(container.firstChild).toHaveClass("custom-class");
  });

  it("should have centered flex container", () => {
    const { container } = render(<LoadingSpinner />);
    expect(container.firstChild).toHaveClass("flex", "items-center", "justify-center");
  });
});

describe("PageLoading", () => {
  it("should render LoadingSpinner with large size", () => {
    render(<PageLoading />);
    expect(screen.getByRole("status")).toHaveClass("h-12", "w-12");
  });

  it("should show Loading... text", () => {
    render(<PageLoading />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("should have min-height styling", () => {
    const { container } = render(<PageLoading />);
    expect(container.firstChild).toHaveClass("min-h-[400px]");
  });

  it("should center content", () => {
    const { container } = render(<PageLoading />);
    expect(container.firstChild).toHaveClass("flex", "items-center", "justify-center");
  });
});
