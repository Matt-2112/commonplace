import type { Config } from "tailwindcss";
import { sharedConfig } from "@commonplace/tailwind-config";

export default {
  ...sharedConfig,
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
  ],
  theme: {
    ...sharedConfig.theme,
  },
} satisfies Config;
