import { NextConfig } from "next";

const nextConfig: NextConfig = {
    distDir: 'build',
    serverExternalPackages: [
        '@embedpdf/engine',
        '@embedpdf/engine-ruhtime',
        '@embedpdf/engine-runtime-linux-64'
    ],
    agentRules: true,
}

export default nextConfig;