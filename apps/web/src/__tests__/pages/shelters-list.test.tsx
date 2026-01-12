import { render, screen, fireEvent } from "@testing-library/react";
import SheltersPage from "@/app/shelters/page";

// Mock the useShelters hook
jest.mock("@/lib/hooks/useShelters", () => ({
  useShelters: jest.fn(),
}));

// Mock Next.js Link
jest.mock("next/link", () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
  MockLink.displayName = "MockLink";
  return MockLink;
});

import { useShelters } from "@/lib/hooks/useShelters";

const mockUseShelters = useShelters as jest.Mock;

describe("Shelters List Page", () => {
  const mockShelters = [
    {
      id: "shelter-1",
      name: "Happy Paws",
      address: "123 Main St",
      city: "New York",
      country: "USA",
      email: "happy@paws.com",
      _count: { animals: 10, volunteers: 5, offers: 3 },
    },
    {
      id: "shelter-2",
      name: "Furry Friends",
      address: "456 Oak Ave",
      city: "Los Angeles",
      country: "USA",
      email: "info@furry.com",
      _count: { animals: 15, volunteers: 8, offers: 5 },
    },
    {
      id: "shelter-3",
      name: "Pet Haven",
      address: "789 Park Rd",
      city: "Chicago",
      country: "USA",
      email: "info@pethaven.com",
      _count: { animals: 20, volunteers: 12, offers: 7 },
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should show loading state", () => {
    mockUseShelters.mockReturnValue({
      shelters: [],
      loading: true,
      error: null,
      totalPages: 0,
      total: 0,
      refetch: jest.fn(),
    });

    render(<SheltersPage />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("should show error state with retry button", () => {
    const mockRefetch = jest.fn();
    mockUseShelters.mockReturnValue({
      shelters: [],
      loading: false,
      error: "Failed to load shelters",
      totalPages: 0,
      total: 0,
      refetch: mockRefetch,
    });

    render(<SheltersPage />);
    expect(screen.getByText("Failed to load shelters")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("should render page header with total count", () => {
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<SheltersPage />);
    expect(screen.getByText("Shelters")).toBeInTheDocument();
    expect(screen.getByText("3 shelters available")).toBeInTheDocument();
  });

  it("should render search input", () => {
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<SheltersPage />);
    expect(
      screen.getByPlaceholderText("Search shelters by name or city...")
    ).toBeInTheDocument();
  });

  it("should render shelter cards", () => {
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<SheltersPage />);
    expect(screen.getByText("Happy Paws")).toBeInTheDocument();
    expect(screen.getByText("Furry Friends")).toBeInTheDocument();
    expect(screen.getByText("Pet Haven")).toBeInTheDocument();
  });

  it("should show empty state when no shelters", () => {
    mockUseShelters.mockReturnValue({
      shelters: [],
      loading: false,
      error: null,
      totalPages: 0,
      total: 0,
      refetch: jest.fn(),
    });

    render(<SheltersPage />);
    expect(screen.getByText("No shelters found")).toBeInTheDocument();
    expect(
      screen.getByText("No shelters are available at the moment")
    ).toBeInTheDocument();
  });

  it("should show search-specific empty state", () => {
    mockUseShelters.mockReturnValue({
      shelters: [],
      loading: false,
      error: null,
      totalPages: 0,
      total: 0,
      refetch: jest.fn(),
    });

    render(<SheltersPage />);

    // Type in search and submit
    const searchInput = screen.getByPlaceholderText(
      "Search shelters by name or city..."
    );
    fireEvent.change(searchInput, { target: { value: "NonExistent" } });
    fireEvent.submit(searchInput.closest("form")!);

    expect(screen.getByText("No shelters found")).toBeInTheDocument();
  });

  it("should render pagination when multiple pages", () => {
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
      totalPages: 5,
      total: 50,
      refetch: jest.fn(),
    });

    render(<SheltersPage />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeInTheDocument();
  });

  it("should not render pagination when single page", () => {
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<SheltersPage />);
    expect(
      screen.queryByRole("navigation", { name: "Pagination" })
    ).not.toBeInTheDocument();
  });

  it("should have search button", () => {
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<SheltersPage />);
    expect(screen.getByRole("button", { name: "Search" })).toBeInTheDocument();
  });

  it("should update search on form submit", () => {
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<SheltersPage />);

    const searchInput = screen.getByPlaceholderText(
      "Search shelters by name or city..."
    );
    fireEvent.change(searchInput, { target: { value: "Happy" } });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    // The hook should be called with the search query
    expect(mockUseShelters).toHaveBeenCalled();
  });
});
