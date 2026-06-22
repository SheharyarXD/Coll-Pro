export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("uz-UZ", {
    style: "currency",
    currency: "UZS",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Utility to lighten or darken RGB
export function adjustColor(R: number, G: number, B: number, percent: number) {
  const amt = Math.round(2.55 * percent);
  return [
    Math.min(255, Math.max(0, R + amt)),
    Math.min(255, Math.max(0, G + amt)),
    Math.min(255, Math.max(0, B + amt)),
  ];
}

// Convert RGB → HEX
export function rgbToHex([R, G, B]: number[]) {
  return "#" + [R, G, B].map((x) => x.toString(16).padStart(2, "0")).join("");
}
