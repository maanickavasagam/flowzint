/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // next/image is not used, so keep the image optimizer endpoint switched off.
  images: { unoptimized: true },
  // better-sqlite3 is a native module — keep it external to the server bundle.
  webpack: (config) => {
    config.externals = [...(config.externals || []), "better-sqlite3"];
    return config;
  },
  experimental: {
    instrumentationHook: true,
    serverComponentsExternalPackages: ["better-sqlite3", "nodemailer"],
  },
};

export default nextConfig;
