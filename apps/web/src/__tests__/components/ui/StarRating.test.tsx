import { render, screen } from "@testing-library/react";
import { StarRating } from "@/components/ui/StarRating";

describe("StarRating", () => {
  it("should render the correct number of stars", () => {
    render(<StarRating rating={3} />);
    const starContainer = screen.getByRole("img");
    expect(starContainer).toBeInTheDocument();
    expect(starContainer.querySelectorAll("svg")).toHaveLength(5);
  });

  it("should display correct aria-label for rating", () => {
    render(<StarRating rating={4} />);
    expect(screen.getByRole("img")).toHaveAttribute("aria-label", "4 out of 5 stars");
  });

  it("should display correct aria-label for zero rating", () => {
    render(<StarRating rating={0} />);
    expect(screen.getByRole("img")).toHaveAttribute("aria-label", "0 out of 5 stars");
  });

  it("should clamp rating to maxRating", () => {
    render(<StarRating rating={7} maxRating={5} />);
    expect(screen.getByRole("img")).toHaveAttribute("aria-label", "5 out of 5 stars");
  });

  it("should clamp negative rating to 0", () => {
    render(<StarRating rating={-1} />);
    expect(screen.getByRole("img")).toHaveAttribute("aria-label", "0 out of 5 stars");
  });

  it("should respect custom maxRating", () => {
    render(<StarRating rating={3} maxRating={10} />);
    const starContainer = screen.getByRole("img");
    expect(starContainer.querySelectorAll("svg")).toHaveLength(10);
    expect(starContainer).toHaveAttribute("aria-label", "3 out of 10 stars");
  });

  it("should show label when showLabel is true", () => {
    render(<StarRating rating={4} showLabel />);
    expect(screen.getByText("4/5")).toBeInTheDocument();
  });

  it("should show 'Not rated' label for zero rating", () => {
    render(<StarRating rating={0} showLabel />);
    expect(screen.getByText("Not rated")).toBeInTheDocument();
  });

  it("should not show label by default", () => {
    render(<StarRating rating={4} />);
    expect(screen.queryByText("4/5")).not.toBeInTheDocument();
  });

  it("should apply custom className", () => {
    const { container } = render(<StarRating rating={3} className="custom-class" />);
    expect(container.firstChild).toHaveClass("custom-class");
  });

  it("should apply correct size classes for sm", () => {
    render(<StarRating rating={3} size="sm" />);
    const stars = screen.getByRole("img").querySelectorAll("svg");
    expect(stars[0]).toHaveClass("w-4", "h-4");
  });

  it("should apply correct size classes for md", () => {
    render(<StarRating rating={3} size="md" />);
    const stars = screen.getByRole("img").querySelectorAll("svg");
    expect(stars[0]).toHaveClass("w-5", "h-5");
  });

  it("should apply correct size classes for lg", () => {
    render(<StarRating rating={3} size="lg" />);
    const stars = screen.getByRole("img").querySelectorAll("svg");
    expect(stars[0]).toHaveClass("w-6", "h-6");
  });

  it("should have filled stars for rating positions", () => {
    render(<StarRating rating={3} />);
    const stars = screen.getByRole("img").querySelectorAll("svg");
    // First 3 stars should be filled (yellow)
    expect(stars[0]).toHaveClass("text-yellow-400");
    expect(stars[1]).toHaveClass("text-yellow-400");
    expect(stars[2]).toHaveClass("text-yellow-400");
    // Last 2 stars should be empty (gray)
    expect(stars[3]).toHaveClass("text-gray-300");
    expect(stars[4]).toHaveClass("text-gray-300");
  });
});
