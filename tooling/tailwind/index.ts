import type { Config } from "tailwindcss";

export const sharedConfig: Omit<Config, "content"> = {
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f5f3ff",
          100: "#ede9fe",
          200: "#ddd6fe",
          300: "#c4b5fd",
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#7c3aed",
          700: "#6d28d9",
          800: "#5b21b6",
          900: "#4c1d95",
          950: "#2e1065",
        },
        parchment: {
          50: "#faf8f1",
          100: "#f4f0e0",
          200: "#e8dfc0",
          300: "#d9c899",
          400: "#c9ae6e",
          500: "#b99850",
          600: "#a07d3e",
          700: "#836334",
          800: "#6c502e",
          900: "#5a4228",
        },
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "Times", "serif"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
    },
  },
};
