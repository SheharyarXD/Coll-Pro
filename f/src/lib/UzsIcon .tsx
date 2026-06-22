// components/icons/UzsIcon.tsx
import { LucideProps } from "lucide-react";

export const UzsIcon = (props: LucideProps) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 26 26"
    preserveAspectRatio="xMidYMid meet"
    overflow="visible"
    fill="none"
    stroke="none"
  >
    <text
      x="50%"
      y="50%"
      textAnchor="middle"
      dominantBaseline="middle"
      alignmentBaseline="central"
      fontSize="18"
      fontWeight="700"
      fill="currentColor"
      style={{
        fontFamily:
          'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial',
        lineHeight: 1,
        whiteSpace: "pre",
      }}
    >
      UZS
    </text>
  </svg>
);
