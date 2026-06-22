import { JSX } from "react/jsx-runtime";
import React from "react";

export const CurrencyIcon = (
  props: JSX.IntrinsicAttributes & React.SVGProps<SVGSVGElement>,
) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1}
  >
    <text x="2" y="17" fontSize="18">
      лв
    </text>
  </svg>
);
