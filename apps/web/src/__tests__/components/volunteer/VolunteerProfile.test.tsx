import { render, screen } from "@testing-library/react";
import { VolunteerProfile } from "@/components/volunteer/VolunteerProfile";

describe("VolunteerProfile", () => {
  const mockVolunteer = {
    id: "vol-1",
    status: "active",
    grade: 4,
    skills: ["dog_walking", "cat_care", "feeding"],
    availability: {
      monday: [{ start: "09:00", end: "12:00" }],
      tuesday: [{ start: "09:00", end: "17:00" }],
      wednesday: [],
      thursday: [{ start: "14:00", end: "18:00" }],
      friday: [],
      saturday: [{ start: "10:00", end: "14:00" }],
      sunday: [],
    },
    emergencyContact: "555-EMERGENCY",
    user: {
      id: "user-1",
      name: "John Doe",
      email: "john@example.com",
    },
    shelter: {
      id: "shelter-1",
      name: "Happy Paws Shelter",
      city: "New York",
      country: "USA",
    },
    _count: {
      errands: 25,
      activities: 50,
    },
    totalHoursVolunteered: 120,
  };

  it("should render volunteer name", () => {
    render(<VolunteerProfile volunteer={mockVolunteer} />);
    expect(screen.getByText("John Doe")).toBeInTheDocument();
  });

  it("should render volunteer email", () => {
    render(<VolunteerProfile volunteer={mockVolunteer} />);
    expect(screen.getByText("john@example.com")).toBeInTheDocument();
  });

  it("should render status badge", () => {
    render(<VolunteerProfile volunteer={mockVolunteer} />);
    expect(screen.getByText("active")).toBeInTheDocument();
  });

  it("should render star rating", () => {
    render(<VolunteerProfile volunteer={mockVolunteer} />);
    expect(screen.getByText("4/5")).toBeInTheDocument();
  });

  it("should render errands count", () => {
    render(<VolunteerProfile volunteer={mockVolunteer} />);
    expect(screen.getByText("25")).toBeInTheDocument();
    expect(screen.getByText("Errands")).toBeInTheDocument();
  });

  it("should render total hours", () => {
    render(<VolunteerProfile volunteer={mockVolunteer} />);
    expect(screen.getByText("120")).toBeInTheDocument();
    expect(screen.getByText("Hours")).toBeInTheDocument();
  });

  it("should render skills section with badges", () => {
    render(<VolunteerProfile volunteer={mockVolunteer} />);
    expect(screen.getByText("Skills")).toBeInTheDocument();
    expect(screen.getByText("dog walking")).toBeInTheDocument();
    expect(screen.getByText("cat care")).toBeInTheDocument();
    expect(screen.getByText("feeding")).toBeInTheDocument();
  });

  it("should not render skills section when skills is empty", () => {
    const volunteerNoSkills = { ...mockVolunteer, skills: [] };
    render(<VolunteerProfile volunteer={volunteerNoSkills} />);
    expect(screen.queryByText("Skills")).not.toBeInTheDocument();
  });

  it("should render availability section", () => {
    render(<VolunteerProfile volunteer={mockVolunteer} />);
    expect(screen.getByText("Weekly Availability")).toBeInTheDocument();
    expect(screen.getByText("monday")).toBeInTheDocument();
    expect(screen.getByText("09:00 - 12:00")).toBeInTheDocument();
  });

  it("should show 'Not available' for days without slots", () => {
    render(<VolunteerProfile volunteer={mockVolunteer} />);
    // Wednesday has no availability
    const allNotAvailable = screen.getAllByText("Not available");
    expect(allNotAvailable.length).toBeGreaterThan(0);
  });

  it("should render shelter information", () => {
    render(<VolunteerProfile volunteer={mockVolunteer} />);
    expect(screen.getByText("Associated Shelter")).toBeInTheDocument();
    expect(screen.getByText("Happy Paws Shelter")).toBeInTheDocument();
    expect(screen.getByText("New York, USA")).toBeInTheDocument();
  });

  it("should not render shelter section when shelter is null", () => {
    const volunteerNoShelter = { ...mockVolunteer, shelter: null };
    render(<VolunteerProfile volunteer={volunteerNoShelter} />);
    expect(screen.queryByText("Associated Shelter")).not.toBeInTheDocument();
  });

  it("should render emergency contact", () => {
    render(<VolunteerProfile volunteer={mockVolunteer} />);
    expect(screen.getByText("Emergency Contact")).toBeInTheDocument();
    expect(screen.getByText("555-EMERGENCY")).toBeInTheDocument();
  });

  it("should not render emergency contact when not provided", () => {
    const volunteerNoContact = { ...mockVolunteer, emergencyContact: null };
    render(<VolunteerProfile volunteer={volunteerNoContact} />);
    expect(screen.queryByText("Emergency Contact")).not.toBeInTheDocument();
  });

  it("should render avatar with first letter of name", () => {
    render(<VolunteerProfile volunteer={mockVolunteer} />);
    expect(screen.getByText("J")).toBeInTheDocument();
  });

  it("should render V when user name is not available", () => {
    const volunteerNoUser = { ...mockVolunteer, user: null };
    render(<VolunteerProfile volunteer={volunteerNoUser} />);
    expect(screen.getByText("V")).toBeInTheDocument();
  });

  it("should render 'Unknown Volunteer' when user is null", () => {
    const volunteerNoUser = { ...mockVolunteer, user: null };
    render(<VolunteerProfile volunteer={volunteerNoUser} />);
    expect(screen.getByText("Unknown Volunteer")).toBeInTheDocument();
  });

  it("should handle zero errands and hours", () => {
    const volunteerNoActivity = {
      ...mockVolunteer,
      _count: { errands: 0, activities: 0 },
      totalHoursVolunteered: 0,
    };
    render(<VolunteerProfile volunteer={volunteerNoActivity} />);
    expect(screen.getAllByText("0")).toHaveLength(2);
  });

  it("should handle grade of 0 (unrated)", () => {
    const volunteerNoGrade = { ...mockVolunteer, grade: 0 };
    render(<VolunteerProfile volunteer={volunteerNoGrade} />);
    expect(screen.getByText("Not rated")).toBeInTheDocument();
  });

  it("should apply custom className", () => {
    const { container } = render(
      <VolunteerProfile volunteer={mockVolunteer} className="custom-profile" />
    );
    expect(container.firstChild).toHaveClass("custom-profile");
  });

  it("should not render availability section when availability is null", () => {
    const volunteerNoAvailability = { ...mockVolunteer, availability: null };
    render(<VolunteerProfile volunteer={volunteerNoAvailability} />);
    expect(screen.queryByText("Weekly Availability")).not.toBeInTheDocument();
  });

  it("should format multiple time slots correctly", () => {
    const volunteerMultipleSlots = {
      ...mockVolunteer,
      availability: {
        monday: [
          { start: "09:00", end: "12:00" },
          { start: "14:00", end: "18:00" },
        ],
        tuesday: [],
        wednesday: [],
        thursday: [],
        friday: [],
        saturday: [],
        sunday: [],
      },
    };
    render(<VolunteerProfile volunteer={volunteerMultipleSlots} />);
    expect(screen.getByText("09:00 - 12:00, 14:00 - 18:00")).toBeInTheDocument();
  });
});
