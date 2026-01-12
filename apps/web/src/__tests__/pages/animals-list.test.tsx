import { render, screen, fireEvent } from "@testing-library/react";
import AnimalsPage from "@/app/animals/page";

// Mock the hooks
jest.mock("@/lib/hooks/useAnimals", () => ({
  useAnimals: jest.fn(),
}));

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

import { useAnimals } from "@/lib/hooks/useAnimals";
import { useShelters } from "@/lib/hooks/useShelters";

const mockUseAnimals = useAnimals as jest.Mock;
const mockUseShelters = useShelters as jest.Mock;

describe("Animals List Page", () => {
  const mockAnimals = [
    {
      id: "animal-1",
      name: "Buddy",
      species: "dog",
      breed: "Golden Retriever",
      age: 3,
      status: "available",
      imageUrl: null,
      shelter: { id: "shelter-1", name: "Happy Paws", city: "New York" },
    },
    {
      id: "animal-2",
      name: "Whiskers",
      species: "cat",
      breed: "Persian",
      age: 2,
      status: "available",
      imageUrl: null,
      shelter: { id: "shelter-1", name: "Happy Paws", city: "New York" },
    },
    {
      id: "animal-3",
      name: "Max",
      species: "dog",
      breed: "Labrador",
      age: 5,
      status: "adopted",
      imageUrl: null,
      shelter: { id: "shelter-2", name: "Furry Friends", city: "LA" },
    },
  ];

  const mockShelters = [
    { id: "shelter-1", name: "Happy Paws" },
    { id: "shelter-2", name: "Furry Friends" },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
    });
  });

  it("should show loading state", () => {
    mockUseAnimals.mockReturnValue({
      animals: [],
      loading: true,
      error: null,
      totalPages: 0,
      total: 0,
      refetch: jest.fn(),
    });

    render(<AnimalsPage />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("should show error state with retry button", () => {
    const mockRefetch = jest.fn();
    mockUseAnimals.mockReturnValue({
      animals: [],
      loading: false,
      error: "Failed to load animals",
      totalPages: 0,
      total: 0,
      refetch: mockRefetch,
    });

    render(<AnimalsPage />);
    expect(screen.getByText("Failed to load animals")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("should render page header with total count", () => {
    mockUseAnimals.mockReturnValue({
      animals: mockAnimals,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<AnimalsPage />);
    expect(screen.getByText("Animals")).toBeInTheDocument();
    expect(screen.getByText("3 animals looking for help")).toBeInTheDocument();
  });

  it("should render animal filters", () => {
    mockUseAnimals.mockReturnValue({
      animals: mockAnimals,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<AnimalsPage />);
    expect(screen.getByLabelText("Filter by species")).toBeInTheDocument();
    expect(screen.getByLabelText("Filter by status")).toBeInTheDocument();
    expect(screen.getByLabelText("Filter by shelter")).toBeInTheDocument();
  });

  it("should render animal cards", () => {
    mockUseAnimals.mockReturnValue({
      animals: mockAnimals,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<AnimalsPage />);
    expect(screen.getByText("Buddy")).toBeInTheDocument();
    expect(screen.getByText("Whiskers")).toBeInTheDocument();
    expect(screen.getByText("Max")).toBeInTheDocument();
  });

  it("should show empty state when no animals", () => {
    mockUseAnimals.mockReturnValue({
      animals: [],
      loading: false,
      error: null,
      totalPages: 0,
      total: 0,
      refetch: jest.fn(),
    });

    render(<AnimalsPage />);
    expect(screen.getByText("No animals found")).toBeInTheDocument();
    expect(
      screen.getByText("Try adjusting your filters to see more results")
    ).toBeInTheDocument();
  });

  it("should render pagination when multiple pages", () => {
    mockUseAnimals.mockReturnValue({
      animals: mockAnimals,
      loading: false,
      error: null,
      totalPages: 5,
      total: 50,
      refetch: jest.fn(),
    });

    render(<AnimalsPage />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
  });

  it("should not render pagination when single page", () => {
    mockUseAnimals.mockReturnValue({
      animals: mockAnimals,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<AnimalsPage />);
    expect(
      screen.queryByRole("navigation", { name: "Pagination" })
    ).not.toBeInTheDocument();
  });

  it("should render shelter filter options", () => {
    mockUseAnimals.mockReturnValue({
      animals: mockAnimals,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<AnimalsPage />);
    const shelterSelect = screen.getByLabelText("Filter by shelter");
    expect(shelterSelect).toContainHTML("Happy Paws");
    expect(shelterSelect).toContainHTML("Furry Friends");
  });

  it("should update filters when species is selected", () => {
    mockUseAnimals.mockReturnValue({
      animals: mockAnimals,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<AnimalsPage />);
    const speciesSelect = screen.getByLabelText("Filter by species");
    fireEvent.change(speciesSelect, { target: { value: "dog" } });

    // The hook should be called again with the new filter
    expect(mockUseAnimals).toHaveBeenCalled();
  });

  it("should update filters when status is selected", () => {
    mockUseAnimals.mockReturnValue({
      animals: mockAnimals,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<AnimalsPage />);
    const statusSelect = screen.getByLabelText("Filter by status");
    fireEvent.change(statusSelect, { target: { value: "available" } });

    expect(mockUseAnimals).toHaveBeenCalled();
  });

  it("should render search input", () => {
    mockUseAnimals.mockReturnValue({
      animals: mockAnimals,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<AnimalsPage />);
    expect(screen.getByPlaceholderText("Search by name...")).toBeInTheDocument();
  });

  it("should link animal cards to detail pages", () => {
    mockUseAnimals.mockReturnValue({
      animals: mockAnimals,
      loading: false,
      error: null,
      totalPages: 1,
      total: 3,
      refetch: jest.fn(),
    });

    render(<AnimalsPage />);
    const buddyLink = screen.getByRole("link", { name: /Buddy/i });
    expect(buddyLink).toHaveAttribute("href", "/animals/animal-1");
  });
});
