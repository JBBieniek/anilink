import { render, screen, waitFor, act } from "@testing-library/react";
import HomePage from "@/app/page";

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

describe("Home Page", () => {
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
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render welcome message", async () => {
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<HomePage />);
    expect(screen.getByText("Welcome to AniLink")).toBeInTheDocument();
  });

  it("should render subtitle", async () => {
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<HomePage />);
    expect(
      screen.getByText("Your volunteer portal for animal shelters")
    ).toBeInTheDocument();
  });

  it("should render navigation cards", async () => {
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<HomePage />);
    expect(screen.getByText("My Profile")).toBeInTheDocument();
    expect(screen.getByText("Browse Shelters")).toBeInTheDocument();
    expect(screen.getByText("Meet the Animals")).toBeInTheDocument();
  });

  it("should have correct navigation links", async () => {
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<HomePage />);
    expect(screen.getByRole("link", { name: /my profile/i })).toHaveAttribute(
      "href",
      "/profile"
    );
    expect(screen.getByRole("link", { name: /browse shelters/i })).toHaveAttribute(
      "href",
      "/shelters"
    );
    expect(screen.getByRole("link", { name: /meet the animals/i })).toHaveAttribute(
      "href",
      "/animals"
    );
  });

  it("should render featured shelters section", async () => {
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<HomePage />);
    expect(screen.getByText("Featured Shelters")).toBeInTheDocument();
    expect(screen.getByText("Happy Paws")).toBeInTheDocument();
    expect(screen.getByText("Furry Friends")).toBeInTheDocument();
  });

  it("should show loading state", async () => {
    mockUseShelters.mockReturnValue({
      shelters: [],
      loading: true,
      error: null,
      refetch: jest.fn(),
    });

    render(<HomePage />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("should show error state with retry button", async () => {
    const mockRefetch = jest.fn();
    mockUseShelters.mockReturnValue({
      shelters: [],
      loading: false,
      error: "Failed to load shelters",
      refetch: mockRefetch,
    });

    render(<HomePage />);
    expect(screen.getByText("Failed to load shelters")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("should have 'View all' link to shelters", async () => {
    mockUseShelters.mockReturnValue({
      shelters: mockShelters,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<HomePage />);
    expect(screen.getByRole("link", { name: "View all" })).toHaveAttribute(
      "href",
      "/shelters"
    );
  });
});
