import { render, screen, fireEvent } from "@testing-library/react";
import ShelterDetailPage from "@/app/shelters/[id]/page";

// Mock the useShelter hook
jest.mock("@/lib/hooks/useShelters", () => ({
  useShelter: jest.fn(),
}));

// Mock Next.js Link
jest.mock("next/link", () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
  MockLink.displayName = "MockLink";
  return MockLink;
});

// Mock React's use() hook for params
jest.mock("react", () => {
  const actualReact = jest.requireActual("react");
  return {
    ...actualReact,
    use: (promise: Promise<unknown> | { id: string }) => {
      if (promise && typeof promise === "object" && "id" in promise) {
        return promise;
      }
      // For promises, assume they resolve to { id: 'test-shelter-id' }
      return { id: "test-shelter-id" };
    },
  };
});

import { useShelter } from "@/lib/hooks/useShelters";

const mockUseShelter = useShelter as jest.Mock;

describe("Shelter Detail Page", () => {
  const mockShelter = {
    id: "shelter-1",
    name: "Happy Paws Shelter",
    address: "123 Main St",
    city: "New York",
    country: "USA",
    email: "happy@paws.com",
    phone: "555-1234",
    website: "https://happypaws.com",
    _count: { animals: 10, volunteers: 5, offers: 3 },
    animals: [
      {
        id: "animal-1",
        name: "Buddy",
        species: "dog",
        breed: "Golden Retriever",
        age: 3,
        status: "available",
        imageUrl: null,
      },
      {
        id: "animal-2",
        name: "Whiskers",
        species: "cat",
        breed: "Persian",
        age: 2,
        status: "available",
        imageUrl: null,
      },
    ],
  };

  const mockParams = Promise.resolve({ id: "shelter-1" });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should show loading state", () => {
    mockUseShelter.mockReturnValue({
      shelter: null,
      loading: true,
      error: null,
      refetch: jest.fn(),
    });

    render(<ShelterDetailPage params={mockParams} />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("should show error state with retry button", () => {
    const mockRefetch = jest.fn();
    mockUseShelter.mockReturnValue({
      shelter: null,
      loading: false,
      error: "Failed to load shelter",
      refetch: mockRefetch,
    });

    render(<ShelterDetailPage params={mockParams} />);
    expect(screen.getByText("Failed to load shelter")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("should show not found error when shelter is null", () => {
    mockUseShelter.mockReturnValue({
      shelter: null,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ShelterDetailPage params={mockParams} />);
    expect(screen.getByText("Shelter not found")).toBeInTheDocument();
  });

  it("should render shelter name in header", () => {
    mockUseShelter.mockReturnValue({
      shelter: mockShelter,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ShelterDetailPage params={mockParams} />);
    // Name appears in header and body
    expect(screen.getAllByText("Happy Paws Shelter").length).toBeGreaterThanOrEqual(1);
  });

  it("should render breadcrumb navigation", () => {
    mockUseShelter.mockReturnValue({
      shelter: mockShelter,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ShelterDetailPage params={mockParams} />);
    expect(screen.getByRole("link", { name: "Shelters" })).toHaveAttribute(
      "href",
      "/shelters"
    );
  });

  it("should render shelter address", () => {
    mockUseShelter.mockReturnValue({
      shelter: mockShelter,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ShelterDetailPage params={mockParams} />);
    expect(screen.getByText(/123 Main St/)).toBeInTheDocument();
    expect(screen.getByText(/New York, USA/)).toBeInTheDocument();
  });

  it("should render contact info", () => {
    mockUseShelter.mockReturnValue({
      shelter: mockShelter,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ShelterDetailPage params={mockParams} />);
    expect(screen.getByText("happy@paws.com")).toBeInTheDocument();
    expect(screen.getByText("555-1234")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Visit website" })).toHaveAttribute(
      "href",
      "https://happypaws.com"
    );
  });

  it("should render statistics", () => {
    mockUseShelter.mockReturnValue({
      shelter: mockShelter,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ShelterDetailPage params={mockParams} />);
    expect(screen.getByText("Statistics")).toBeInTheDocument();
    // "Animals" appears in both stats and section heading, so use getAllByText
    expect(screen.getAllByText("Animals").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("Volunteers")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("Offers")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("should render animal cards", () => {
    mockUseShelter.mockReturnValue({
      shelter: mockShelter,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ShelterDetailPage params={mockParams} />);
    expect(screen.getByText("Buddy")).toBeInTheDocument();
    expect(screen.getByText("Whiskers")).toBeInTheDocument();
  });

  it("should render status filter dropdown", () => {
    mockUseShelter.mockReturnValue({
      shelter: mockShelter,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ShelterDetailPage params={mockParams} />);
    const select = screen.getByRole("combobox");
    expect(select).toContainHTML("All Animals");
    expect(select).toContainHTML("Available");
    expect(select).toContainHTML("Adopted");
  });

  it("should show empty message when no animals match filter", () => {
    const shelterNoAnimals = { ...mockShelter, animals: [] };
    mockUseShelter.mockReturnValue({
      shelter: shelterNoAnimals,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ShelterDetailPage params={mockParams} />);
    expect(
      screen.getByText("No animals found matching the selected filter.")
    ).toBeInTheDocument();
  });

  it("should handle shelter without optional fields", () => {
    const minimalShelter = {
      ...mockShelter,
      phone: null,
      website: null,
    };
    mockUseShelter.mockReturnValue({
      shelter: minimalShelter,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ShelterDetailPage params={mockParams} />);
    expect(screen.queryByText("555-1234")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Visit website" })
    ).not.toBeInTheDocument();
  });

  it("should have email link with correct href", () => {
    mockUseShelter.mockReturnValue({
      shelter: mockShelter,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ShelterDetailPage params={mockParams} />);
    expect(screen.getByRole("link", { name: "happy@paws.com" })).toHaveAttribute(
      "href",
      "mailto:happy@paws.com"
    );
  });

  it("should have phone link with correct href", () => {
    mockUseShelter.mockReturnValue({
      shelter: mockShelter,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ShelterDetailPage params={mockParams} />);
    expect(screen.getByRole("link", { name: "555-1234" })).toHaveAttribute(
      "href",
      "tel:555-1234"
    );
  });
});
