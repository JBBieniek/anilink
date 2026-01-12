import { render, screen } from "@testing-library/react";
import { Badge, StatusBadge, SkillBadge } from "@/components/ui/Badge";

describe("Badge", () => {
  it("should render children text", () => {
    render(<Badge>Test Badge</Badge>);
    expect(screen.getByText("Test Badge")).toBeInTheDocument();
  });

  it("should apply default variant classes", () => {
    render(<Badge>Default</Badge>);
    expect(screen.getByText("Default")).toHaveClass("bg-gray-100", "text-gray-700");
  });

  it("should apply success variant classes", () => {
    render(<Badge variant="success">Success</Badge>);
    expect(screen.getByText("Success")).toHaveClass("bg-green-100", "text-green-700");
  });

  it("should apply warning variant classes", () => {
    render(<Badge variant="warning">Warning</Badge>);
    expect(screen.getByText("Warning")).toHaveClass("bg-yellow-100", "text-yellow-700");
  });

  it("should apply error variant classes", () => {
    render(<Badge variant="error">Error</Badge>);
    expect(screen.getByText("Error")).toHaveClass("bg-red-100", "text-red-700");
  });

  it("should apply info variant classes", () => {
    render(<Badge variant="info">Info</Badge>);
    expect(screen.getByText("Info")).toHaveClass("bg-blue-100", "text-blue-700");
  });

  it("should apply secondary variant classes", () => {
    render(<Badge variant="secondary">Secondary</Badge>);
    expect(screen.getByText("Secondary")).toHaveClass("bg-purple-100", "text-purple-700");
  });

  it("should apply sm size classes by default", () => {
    render(<Badge>Small</Badge>);
    expect(screen.getByText("Small")).toHaveClass("px-2", "py-0.5", "text-xs");
  });

  it("should apply md size classes", () => {
    render(<Badge size="md">Medium</Badge>);
    expect(screen.getByText("Medium")).toHaveClass("px-2.5", "py-1", "text-sm");
  });

  it("should apply custom className", () => {
    render(<Badge className="custom-class">Custom</Badge>);
    expect(screen.getByText("Custom")).toHaveClass("custom-class");
  });
});

describe("StatusBadge", () => {
  it("should render active status with success variant", () => {
    render(<StatusBadge status="active" />);
    expect(screen.getByText("active")).toHaveClass("bg-green-100");
  });

  it("should render available status with success variant", () => {
    render(<StatusBadge status="available" />);
    expect(screen.getByText("available")).toHaveClass("bg-green-100");
  });

  it("should render pending status with warning variant", () => {
    render(<StatusBadge status="pending" />);
    expect(screen.getByText("pending")).toHaveClass("bg-yellow-100");
  });

  it("should render suspended status with error variant", () => {
    render(<StatusBadge status="suspended" />);
    expect(screen.getByText("suspended")).toHaveClass("bg-red-100");
  });

  it("should render adopted status with info variant", () => {
    render(<StatusBadge status="adopted" />);
    expect(screen.getByText("adopted")).toHaveClass("bg-blue-100");
  });

  it("should replace underscores with spaces", () => {
    render(<StatusBadge status="in_progress" />);
    expect(screen.getByText("in progress")).toBeInTheDocument();
  });

  it("should apply capitalize class", () => {
    render(<StatusBadge status="active" />);
    expect(screen.getByText("active")).toHaveClass("capitalize");
  });

  it("should handle unknown status with default variant", () => {
    render(<StatusBadge status="unknown_status" />);
    expect(screen.getByText("unknown status")).toHaveClass("bg-gray-100");
  });
});

describe("SkillBadge", () => {
  it("should render skill with secondary variant", () => {
    render(<SkillBadge skill="dog_walking" />);
    expect(screen.getByText("dog walking")).toHaveClass("bg-purple-100");
  });

  it("should replace underscores with spaces", () => {
    render(<SkillBadge skill="cat_care" />);
    expect(screen.getByText("cat care")).toBeInTheDocument();
  });

  it("should apply capitalize class", () => {
    render(<SkillBadge skill="feeding" />);
    expect(screen.getByText("feeding")).toHaveClass("capitalize");
  });
});
