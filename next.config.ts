import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    domains: [`amzn-s3-dmly-staging-bucket.s3.ap-south-1.amazonaws.com`],
  },
};

export default nextConfig;
