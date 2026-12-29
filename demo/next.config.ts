import path from 'node:path';
import type { NextConfig } from 'next';
const nextConfig: NextConfig = {
  output: 'export',
  turbopack: { root: path.resolve(process.cwd(), '..') },
  images: { loader: 'custom', loaderFile: './imagens.ts', imageSizes: [160], deviceSizes: [400, 800, 1500], qualities: [75, 88] },
};
export default nextConfig;
