import { render, screen, fireEvent } from "@testing-library/react";
import { AnimalFilters } from "@/components/animal/AnimalFilters";

describe("AnimalFilters", () => {
  const defaultFilters = {
    species: "",
    status: "",
    shelterId: "",
    search: "",
    traits: [] as string[],
    location: null,
  };

  const mockOnFilterChange = jest.fn();
  const mockShelters = [
    { id: "shelter-1", name: "Happy Paws" },
    { id: "shelter-2", name: "Furry Friends" },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render search input", () => {
    render(
      <AnimalFilters filters={defaultFilters} onFilterChange={mockOnFilterChange} />
    );
    expect(screen.getByPlaceholderText("Search by name...")).toBeInTheDocument();
  });

  it("should render species filter", () => {
    render(
      <AnimalFilters filters={defaultFilters} onFilterChange={mockOnFilterChange} />
    );
    expect(screen.getByLabelText("Filter by species")).toBeInTheDocument();
  });

  it("should render status filter", () => {
    render(
      <AnimalFilters filters={defaultFilters} onFilterChange={mockOnFilterChange} />
    );
    expect(screen.getByLabelText("Filter by status")).toBeInTheDocument();
  });

  it("should not render shelter filter when shelters is empty", () => {
    render(
      <AnimalFilters filters={defaultFilters} onFilterChange={mockOnFilterChange} />
    );
    expect(screen.queryByLabelText("Filter by shelter")).not.toBeInTheDocument();
  });

  it("should render shelter filter when shelters are provided", () => {
    render(
      <AnimalFilters
        filters={defaultFilters}
        onFilterChange={mockOnFilterChange}
        shelters={mockShelters}
      />
    );
    expect(screen.getByLabelText("Filter by shelter")).toBeInTheDocument();
  });

  it("should call onFilterChange when species is selected", () => {
    render(
      <AnimalFilters filters={defaultFilters} onFilterChange={mockOnFilterChange} />
    );
    fireEvent.change(screen.getByLabelText("Filter by species"), {
      target: { value: "dog" },
    });
    expect(mockOnFilterChange).toHaveBeenCalledWith({
      ...defaultFilters,
      species: "dog",
    });
  });

  it("should call onFilterChange when status is selected", () => {
    render(
      <AnimalFilters filters={defaultFilters} onFilterChange={mockOnFilterChange} />
    );
    fireEvent.change(screen.getByLabelText("Filter by status"), {
      target: { value: "available" },
    });
    expect(mockOnFilterChange).toHaveBeenCalledWith({
      ...defaultFilters,
      status: "available",
    });
  });

  it("should call onFilterChange when shelter is selected", () => {
    render(
      <AnimalFilters
        filters={defaultFilters}
        onFilterChange={mockOnFilterChange}
        shelters={mockShelters}
      />
    );
    fireEvent.change(screen.getByLabelText("Filter by shelter"), {
      target: { value: "shelter-1" },
    });
    expect(mockOnFilterChange).toHaveBeenCalledWith({
      ...defaultFilters,
      shelterId: "shelter-1",
    });
  });

  it("should submit search on form submit", () => {
    render(
      <AnimalFilters filters={defaultFilters} onFilterChange={mockOnFilterChange} />
    );
    const searchInput = screen.getByPlaceholderText("Search by name...");
    fireEvent.change(searchInput, { target: { value: "Buddy" } });
    fireEvent.submit(searchInput.closest("form")!);
    expect(mockOnFilterChange).toHaveBeenCalledWith({
      ...defaultFilters,
      search: "Buddy",
    });
  });

  it("should not show clear button when no filters are active", () => {
    render(
      <AnimalFilters filters={defaultFilters} onFilterChange={mockOnFilterChange} />
    );
    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
  });

  it("should show clear button when species filter is active", () => {
    const activeFilters = { ...defaultFilters, species: "dog" };
    render(
      <AnimalFilters filters={activeFilters} onFilterChange={mockOnFilterChange} />
    );
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();
  });

  it("should show clear button when status filter is active", () => {
    const activeFilters = { ...defaultFilters, status: "available" };
    render(
      <AnimalFilters filters={activeFilters} onFilterChange={mockOnFilterChange} />
    );
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();
  });

  it("should show clear button when search is active", () => {
    const activeFilters = { ...defaultFilters, search: "Buddy" };
    render(
      <AnimalFilters filters={activeFilters} onFilterChange={mockOnFilterChange} />
    );
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();
  });

  it("should clear all filters when clear button is clicked", () => {
    const activeFilters = {
      species: "dog",
      status: "available",
      shelterId: "shelter-1",
      search: "Buddy",
      traits: [] as string[],
      location: null,
    };
    render(
      <AnimalFilters
        filters={activeFilters}
        onFilterChange={mockOnFilterChange}
        shelters={mockShelters}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(mockOnFilterChange).toHaveBeenCalledWith({
      species: "",
      status: "",
      shelterId: "",
      search: "",
      traits: [],
      location: null,
    });
  });

  it("should display all species options", () => {
    render(
      <AnimalFilters filters={defaultFilters} onFilterChange={mockOnFilterChange} />
    );
    const select = screen.getByLabelText("Filter by species");
    expect(select).toContainHTML("All Species");
    expect(select).toContainHTML("Dogs");
    expect(select).toContainHTML("Cats");
    expect(select).toContainHTML("Other");
  });

  it("should display all status options", () => {
    render(
      <AnimalFilters filters={defaultFilters} onFilterChange={mockOnFilterChange} />
    );
    const select = screen.getByLabelText("Filter by status");
    expect(select).toContainHTML("All Statuses");
    expect(select).toContainHTML("Available");
    expect(select).toContainHTML("Pending");
    expect(select).toContainHTML("Adopted");
    expect(select).toContainHTML("Fostered");
  });

  it("should apply custom className", () => {
    const { container } = render(
      <AnimalFilters
        filters={defaultFilters}
        onFilterChange={mockOnFilterChange}
        className="custom-filters"
      />
    );
    expect(container.firstChild).toHaveClass("custom-filters");
  });

  it("should reflect current filter values in selects", () => {
    const activeFilters = {
      species: "cat",
      status: "adopted",
      shelterId: "shelter-2",
      search: "",
      traits: [] as string[],
      location: null,
    };
    render(
      <AnimalFilters
        filters={activeFilters}
        onFilterChange={mockOnFilterChange}
        shelters={mockShelters}
      />
    );
    expect(screen.getByLabelText("Filter by species")).toHaveValue("cat");
    expect(screen.getByLabelText("Filter by status")).toHaveValue("adopted");
    expect(screen.getByLabelText("Filter by shelter")).toHaveValue("shelter-2");
  });
});
