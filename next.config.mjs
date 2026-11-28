/** Static export: every page is pre-rendered to plain HTML in /out, so the
 *  homepage reads and works with JavaScript disabled (brief requirement). */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true }, // photos ship pre-optimised (AVIF/WebP/JPEG) via tools/optimize-images.py
  reactStrictMode: true,
};
export default nextConfig;
