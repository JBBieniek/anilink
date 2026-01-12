"use client";

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: "w-4 h-4",
  md: "w-5 h-5",
  lg: "w-6 h-6",
};

export function StarRating({
  rating,
  maxRating = 5,
  size = "md",
  showLabel = false,
  className = "",
}: StarRatingProps) {
  const stars = [];
  const clampedRating = Math.max(0, Math.min(rating, maxRating));

  for (let i = 1; i <= maxRating; i++) {
    const isFilled = i <= clampedRating;
    stars.push(
      <svg
        key={i}
        className={`${sizeClasses[size]} ${
          isFilled ? "text-yellow-400" : "text-gray-300"
        }`}
        fill="currentColor"
        viewBox="0 0 20 20"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401z"
          clipRule="evenodd"
        />
      </svg>
    );
  }

  return (
    <div className={`flex items-center gap-0.5 ${className}`}>
      <div className="flex" role="img" aria-label={`${clampedRating} out of ${maxRating} stars`}>
        {stars}
      </div>
      {showLabel && (
        <span className="ml-2 text-sm text-gray-600">
          {clampedRating === 0 ? "Not rated" : `${clampedRating}/${maxRating}`}
        </span>
      )}
    </div>
  );
}

export default StarRating;
