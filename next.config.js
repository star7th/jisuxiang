/** @type {import('next').NextConfig} */

const nextConfig = {
  output: 'standalone',
  // anydoc 为 NAPI 原生模块，必须外部化，禁止 webpack 打包 .node 二进制
  serverExternalPackages: ['@firecrawl/anydoc'],
  eslint: {
    // 在构建过程中忽略ESLint错误
    ignoreDuringBuilds: true,
  },
  webpack: (config, { isServer, dev }) => {
  // CI 低内存构建（CI_BUILD_LITE=1，仅 Dockerfile 构建阶段设置）：关闭 webpack 缓存与压缩，
  // 压缩改由独立 esbuild 进程完成（npm run build:minify），两阶段内存峰值不叠加。
  if (process.env.CI_BUILD_LITE === '1' && !dev) {
    config.cache = false;
    config.optimization.minimize = false;
  }

    // 处理PDF.js在SSR中的问题
    if (isServer) {
      config.externals.push({
        'pdfjs-dist': 'commonjs pdfjs-dist',
      });
    }
    // 处理canvas模块
    config.resolve.fallback = {
      ...config.resolve.fallback,
      canvas: false,
    };
    
    return config;
  },
  /* config options here */
};

module.exports = nextConfig; 