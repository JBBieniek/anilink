import { render, screen } from "@testing-library/react";
import { ShelterCard } from "@/components/shelter/ShelterCard";

// Mock Next.js Link
jest.mock("next/link", () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
  MockLink.displayName = "MockLink";
  return MockLink;
});

describe("ShelterCard", () => {
  const mockShelter = {
    id: "shelter-1",
    name: "Happy Paws Shelter",
    address: "123 Main St",
    city: "New York",
    country: "USA",
    email: "happy@paws.com",
    phone: "555-1234",
    website: "https://happypaws.com",
    _count: {
      animals: 25,
      volunteers: 10,
      offers: 5,
    },
  };

  it("should render shelter name", () => {
    render(<ShelterCard shelter={mockShelter} />);
    expect(screen.getByText("Happy Paws Shelter")).toBeInTheDocument();
  });

  it("should render shelter location", () => {
    render(<ShelterCard shelter={mockShelter} />);
    expect(screen.getByText("New York, USA")).toBeInTheDocument();
  });

  it("should render animal count", () => {
    render(<ShelterCard shelter={mockShelter} />);
    expect(screen.getByText("25 animals")).toBeInTheDocument();
  });

  it("should render volunteer count", () => {
    render(<ShelterCard shelter={mockShelter} />);
    expect(screen.getByText("10 volunteers")).toBeInTheDocument();
  });

  it("should link to shelter detail page", () => {
    render(<ShelterCard shelter={mockShelter} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/shelters/shelter-1");
  });

  it("should not render counts when _count is undefined", () => {
    const shelterWithoutCounts = {
      ...mockShelter,
      _count: undefined,
    };
    render(<ShelterCard shelter={shelterWithoutCounts} />);
    expect(screen.queryByText(/animals/)).not.toBeInTheDocument();
    expect(screen.queryByText(/volunteers/)).not.toBeInTheDocument();
  });

  it("should apply custom className", () => {
    const { container } = render(
      <ShelterCard shelter={mockShelter} className="custom-class" />
    );
    // Find the Card component (the child of the Link)
    const link = container.querySelector("a");
    expect(link?.firstChild).toHaveClass("custom-class");
  });

  it("should handle shelter without phone", () => {
    const shelterNoPhone = {
      ...mockShelter,
      phone: null,
    };
    render(<ShelterCard shelter={shelterNoPhone} />);
    expect(screen.getByText("Happy Paws Shelter")).toBeInTheDocument();
  });

  it("should handle shelter without website", () => {
    const shelterNoWebsite = {
      ...mockShelter,
      website: null,
    };
    render(<ShelterCard shelter={shelterNoWebsite} />);
    expect(screen.getByText("Happy Paws Shelter")).toBeInTheDocument();
  });

  it("should handle zero animals", () => {
    const shelterNoAnimals = {
      ...mockShelter,
      _count: { animals: 0, volunteers: 5, offers: 2 },
    };
    render(<ShelterCard shelter={shelterNoAnimals} />);
    expect(screen.getByText("0 animals")).toBeInTheDocument();
  });

  it("should handle zero volunteers", () => {
    const shelterNoVolunteers = {
      ...mockShelter,
      _count: { animals: 10, volunteers: 0, offers: 2 },
    };
    render(<ShelterCard shelter={shelterNoVolunteers} />);
    expect(screen.getByText("0 volunteers")).toBeInTheDocument();
  });
});
