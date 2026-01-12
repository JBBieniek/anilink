import { render, screen, fireEvent } from "@testing-library/react";
import { Pagination } from "@/components/ui/Pagination";

describe("Pagination", () => {
  const defaultProps = {
    currentPage: 1,
    totalPages: 5,
    onPageChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should not render when totalPages is 1", () => {
    const { container } = render(
      <Pagination {...defaultProps} totalPages={1} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("should not render when totalPages is 0", () => {
    const { container } = render(
      <Pagination {...defaultProps} totalPages={0} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("should render pagination nav", () => {
    render(<Pagination {...defaultProps} />);
    expect(screen.getByRole("navigation")).toHaveAttribute(
      "aria-label",
      "Pagination"
    );
  });

  it("should render Previous and Next buttons", () => {
    render(<Pagination {...defaultProps} />);
    expect(screen.getByRole("button", { name: "Previous page" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeInTheDocument();
  });

  it("should disable Previous button on first page", () => {
    render(<Pagination {...defaultProps} currentPage={1} />);
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
  });

  it("should disable Next button on last page", () => {
    render(<Pagination {...defaultProps} currentPage={5} />);
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("should call onPageChange with previous page", () => {
    const onPageChange = jest.fn();
    render(<Pagination {...defaultProps} currentPage={3} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("should call onPageChange with next page", () => {
    const onPageChange = jest.fn();
    render(<Pagination {...defaultProps} currentPage={3} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it("should call onPageChange when clicking a page number", () => {
    const onPageChange = jest.fn();
    render(<Pagination {...defaultProps} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole("button", { name: "3" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("should show all pages when totalPages <= 7", () => {
    render(<Pagination {...defaultProps} totalPages={7} />);
    for (let i = 1; i <= 7; i++) {
      expect(screen.getByRole("button", { name: String(i) })).toBeInTheDocument();
    }
  });

  it("should highlight current page", () => {
    render(<Pagination {...defaultProps} currentPage={3} />);
    const currentPageBtn = screen.getByRole("button", { name: "3" });
    expect(currentPageBtn).toHaveClass("bg-primary-600", "text-white");
    expect(currentPageBtn).toHaveAttribute("aria-current", "page");
  });

  it("should show ellipsis for large page ranges", () => {
    render(<Pagination {...defaultProps} totalPages={20} currentPage={10} />);
    const ellipses = screen.getAllByText("...");
    expect(ellipses.length).toBeGreaterThanOrEqual(1);
  });

  it("should apply custom className", () => {
    render(<Pagination {...defaultProps} className="custom-pagination" />);
    expect(screen.getByRole("navigation")).toHaveClass("custom-pagination");
  });

  it("should always show first and last page with many pages", () => {
    render(<Pagination {...defaultProps} totalPages={20} currentPage={10} />);
    expect(screen.getByRole("button", { name: "1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "20" })).toBeInTheDocument();
  });

  it("should show pages around current page", () => {
    render(<Pagination {...defaultProps} totalPages={20} currentPage={10} />);
    expect(screen.getByRole("button", { name: "9" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "10" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "11" })).toBeInTheDocument();
  });
});
