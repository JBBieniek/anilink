import { render, screen, fireEvent } from "@testing-library/react";
import ProfilePage from "@/app/profile/page";

// Mock the hooks
jest.mock("@/lib/hooks/useVolunteer", () => ({
  useFirstVolunteer: jest.fn(),
}));

import { useFirstVolunteer } from "@/lib/hooks/useVolunteer";

const mockUseFirstVolunteer = useFirstVolunteer as jest.Mock;

describe("Profile Page", () => {
  const mockVolunteer = {
    id: "vol-1",
    status: "active",
    grade: 4,
    skills: ["dog_walking", "cat_care"],
    availability: {
      monday: [{ start: "09:00", end: "17:00" }],
    },
    emergencyContact: "555-1234",
    user: {
      id: "user-1",
      name: "John Doe",
      email: "john@example.com",
    },
    shelter: {
      id: "shelter-1",
      name: "Happy Paws",
      city: "New York",
      country: "USA",
    },
    _count: { errands: 10, activities: 20 },
    totalHoursVolunteered: 50,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should show loading state", () => {
    mockUseFirstVolunteer.mockReturnValue({
      volunteer: null,
      loading: true,
      error: null,
      refetch: jest.fn(),
    });

    render(<ProfilePage />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("should render page header", () => {
    mockUseFirstVolunteer.mockReturnValue({
      volunteer: mockVolunteer,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ProfilePage />);
    expect(screen.getByText("My Profile")).toBeInTheDocument();
    expect(screen.getByText("View and manage your volunteer profile")).toBeInTheDocument();
  });

  it("should show error state with retry button", () => {
    const mockRefetch = jest.fn();
    mockUseFirstVolunteer.mockReturnValue({
      volunteer: null,
      loading: false,
      error: "Failed to fetch volunteers",
      refetch: mockRefetch,
    });

    render(<ProfilePage />);
    expect(screen.getByText("Failed to fetch volunteers")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("should call refetch when retry button is clicked", () => {
    const mockRefetch = jest.fn();
    mockUseFirstVolunteer.mockReturnValue({
      volunteer: null,
      loading: false,
      error: "Network error",
      refetch: mockRefetch,
    });

    render(<ProfilePage />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(mockRefetch).toHaveBeenCalled();
  });

  it("should show empty state when no volunteer found", () => {
    mockUseFirstVolunteer.mockReturnValue({
      volunteer: null,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ProfilePage />);
    expect(screen.getByText("No Profile Found")).toBeInTheDocument();
    expect(screen.getByText("Your volunteer profile has not been set up yet.")).toBeInTheDocument();
  });

  it("should render volunteer profile with real data", () => {
    mockUseFirstVolunteer.mockReturnValue({
      volunteer: mockVolunteer,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ProfilePage />);
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("john@example.com")).toBeInTheDocument();
  });

  it("should render skills badges", () => {
    mockUseFirstVolunteer.mockReturnValue({
      volunteer: mockVolunteer,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ProfilePage />);
    expect(screen.getByText("Skills")).toBeInTheDocument();
    expect(screen.getByText("dog walking")).toBeInTheDocument();
    expect(screen.getByText("cat care")).toBeInTheDocument();
  });

  it("should render shelter information", () => {
    mockUseFirstVolunteer.mockReturnValue({
      volunteer: mockVolunteer,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ProfilePage />);
    expect(screen.getByText("Associated Shelter")).toBeInTheDocument();
    expect(screen.getByText("Happy Paws")).toBeInTheDocument();
    expect(screen.getByText("New York, USA")).toBeInTheDocument();
  });

  it("should render star rating", () => {
    mockUseFirstVolunteer.mockReturnValue({
      volunteer: mockVolunteer,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ProfilePage />);
    expect(screen.getByText("4/5")).toBeInTheDocument();
  });

  it("should render errands and hours stats", () => {
    mockUseFirstVolunteer.mockReturnValue({
      volunteer: mockVolunteer,
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ProfilePage />);
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("Errands")).toBeInTheDocument();
    expect(screen.getByText("50")).toBeInTheDocument();
    expect(screen.getByText("Hours")).toBeInTheDocument();
  });
});
