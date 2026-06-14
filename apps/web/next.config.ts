import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: [
    "@commonplace/ui",
    "nativewind",
    "react-native",
    "react-native-web",
    "react-native-css-interop",
  ],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...(config.resolve.alias as Record<string, string>),
      "react-native$": "react-native-web",
    };
    return config;
  },
};

export default config;
