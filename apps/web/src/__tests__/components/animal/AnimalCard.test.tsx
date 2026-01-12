import { render, screen } from "@testing-library/react";
import { AnimalCard } from "@/components/animal/AnimalCard";

// Mock Next.js Link
jest.mock("next/link", () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
  MockLink.displayName = "MockLink";
  return MockLink;
});

describe("AnimalCard", () => {
  const mockAnimal = {
    id: "animal-1",
    name: "Buddy",
    species: "dog",
    breed: "Golden Retriever",
    age: 3,
    description: "A friendly and playful dog",
    imageUrl: "https://example.com/buddy.jpg",
    status: "available",
    shelter: {
      id: "shelter-1",
      name: "Happy Paws Shelter",
      city: "New York",
    },
  };

  it("should render animal name", () => {
    render(<AnimalCard animal={mockAnimal} />);
    expect(screen.getByText("Buddy")).toBeInTheDocument();
  });

  it("should render status badge", () => {
    render(<AnimalCard animal={mockAnimal} />);
    expect(screen.getByText("available")).toBeInTheDocument();
  });

  it("should render breed and age", () => {
    render(<AnimalCard animal={mockAnimal} />);
    expect(screen.getByText("Golden Retriever - 3 years old")).toBeInTheDocument();
  });

  it("should render singular 'year' for age 1", () => {
    const youngAnimal = { ...mockAnimal, age: 1 };
    render(<AnimalCard animal={youngAnimal} />);
    expect(screen.getByText("Golden Retriever - 1 year old")).toBeInTheDocument();
  });

  it("should render 'Unknown breed' when breed is not provided", () => {
    const animalNoBreed = { ...mockAnimal, breed: null };
    render(<AnimalCard animal={animalNoBreed} />);
    expect(screen.getByText("Unknown breed - 3 years old")).toBeInTheDocument();
  });

  it("should render shelter name when showShelter is true", () => {
    render(<AnimalCard animal={mockAnimal} showShelter />);
    expect(screen.getByText("Happy Paws Shelter")).toBeInTheDocument();
  });

  it("should not render shelter when showShelter is false", () => {
    render(<AnimalCard animal={mockAnimal} showShelter={false} />);
    expect(screen.queryByText("Happy Paws Shelter")).not.toBeInTheDocument();
  });

  it("should render description when provided", () => {
    render(<AnimalCard animal={mockAnimal} />);
    expect(screen.getByText("A friendly and playful dog")).toBeInTheDocument();
  });

  it("should not render description when not provided", () => {
    const animalNoDescription = { ...mockAnimal, description: null };
    render(<AnimalCard animal={animalNoDescription} />);
    expect(screen.queryByText("A friendly and playful dog")).not.toBeInTheDocument();
  });

  it("should link to animal detail page", () => {
    render(<AnimalCard animal={mockAnimal} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/animals/animal-1");
  });

  it("should render image when imageUrl is provided", () => {
    render(<AnimalCard animal={mockAnimal} />);
    const img = screen.getByRole("img", { name: "Buddy" });
    expect(img).toHaveAttribute("src", "https://example.com/buddy.jpg");
  });

  it("should render species emoji when imageUrl is not provided", () => {
    const animalNoImage = { ...mockAnimal, imageUrl: null };
    render(<AnimalCard animal={animalNoImage} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    // Should have a species emoji instead
    expect(screen.getByText("🐕")).toBeInTheDocument();
  });

  it("should apply custom className", () => {
    const { container } = render(
      <AnimalCard animal={mockAnimal} className="custom-class" />
    );
    const link = container.querySelector("a");
    expect(link?.firstChild).toHaveClass("custom-class");
  });

  it("should handle cat species", () => {
    const catAnimal = { ...mockAnimal, species: "cat", breed: "Persian" };
    render(<AnimalCard animal={catAnimal} />);
    expect(screen.getByText("Persian - 3 years old")).toBeInTheDocument();
  });

  it("should handle other species", () => {
    const otherAnimal = { ...mockAnimal, species: "bird", breed: "Canary" };
    render(<AnimalCard animal={otherAnimal} />);
    expect(screen.getByText("Canary - 3 years old")).toBeInTheDocument();
  });

  it("should handle animal without age", () => {
    const animalNoAge = { ...mockAnimal, age: null };
    render(<AnimalCard animal={animalNoAge} />);
    expect(screen.getByText("Golden Retriever")).toBeInTheDocument();
    expect(screen.queryByText(/years? old/)).not.toBeInTheDocument();
  });

  it("should handle animal without shelter", () => {
    const animalNoShelter = { ...mockAnimal, shelter: undefined };
    render(<AnimalCard animal={animalNoShelter} showShelter />);
    expect(screen.queryByText("Happy Paws Shelter")).not.toBeInTheDocument();
  });
});
