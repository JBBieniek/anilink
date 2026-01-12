type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "secondary";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: "sm" | "md";
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-gray-100 text-gray-700",
  success: "bg-green-100 text-green-700",
  warning: "bg-yellow-100 text-yellow-700",
  error: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-700",
  secondary: "bg-purple-100 text-purple-700",
};

const sizeClasses = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
};

export function Badge({
  children,
  variant = "default",
  size = "sm",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center font-medium rounded-full ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {children}
    </span>
  );
}

// Status-specific badge helpers
export function StatusBadge({ status }: { status: string }) {
  const statusVariants: Record<string, BadgeVariant> = {
    active: "success",
    available: "success",
    pending: "warning",
    inactive: "secondary",
    suspended: "error",
    terminated: "error",
    adopted: "info",
    fostered: "info",
    scheduled: "info",
    in_progress: "warning",
    completed: "success",
    cancelled: "error",
    no_show: "error",
  };

  const variant = statusVariants[status.toLowerCase()] || "default";
  const displayText = status.replace(/_/g, " ");

  return (
    <Badge variant={variant} className="capitalize">
      {displayText}
    </Badge>
  );
}

// Skill badge
export function SkillBadge({ skill }: { skill: string }) {
  const displayText = skill.replace(/_/g, " ");
  return (
    <Badge variant="secondary" className="capitalize">
      {displayText}
    </Badge>
  );
}

export default Badge;
