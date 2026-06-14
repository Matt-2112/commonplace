import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@commonplace/ui", "nativewind", "react-native-css-interop"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
};

export default config;
