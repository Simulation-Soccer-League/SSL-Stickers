import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Bundle these with @mui/material on the server. Left external, they load a
  // second copy of Emotion, so server and browser class names do not match.
  transpilePackages: ["@mui/material-nextjs", "@mui/x-data-grid"],
};

export default nextConfig;
