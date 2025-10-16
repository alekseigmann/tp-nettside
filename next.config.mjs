/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "wbvqhlhkrjfsqradtgxa.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  webpack: (config, { isServer }) => {
    // Filter out Supabase Edge Runtime warnings to clean up build output
    config.infrastructureLogging = {
      level: "error",
    };

    // Suppress specific warnings more aggressively
    const originalWarn = console.warn;
    console.warn = (...args) => {
      const message = args[0];
      if (
        typeof message === "string" &&
        (message.includes("Node.js API is used") ||
          message.includes("Edge Runtime") ||
          message.includes("Serializing big strings"))
      ) {
        return; // Suppress these warnings
      }
      originalWarn.apply(console, args);
    };

    return config;
  },
  // Suppress build warnings in console
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 2,
  },
};

export default nextConfig;
