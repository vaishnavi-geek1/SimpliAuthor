// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   /* config options here */
//   reactStrictMode: true,
//   // typescript: {
//   //   ignoreBuildErrors: true,
//   // },
//   // eslint: {
//   //   ignoreDuringBuilds: true,
//   // },
//   reactCompiler: true,
//   experimental: {
//     serverActions: {
//       allowedOrigins: [],
//     },
//   },
//   images: {
//     remotePatterns: [
//       {
//         protocol: "https",
//         hostname: "simplicourseapi.ourdemoapps.com",
//       },
//       {
//         protocol: "https",
//         hostname: "app.simpliauthor.com",
//       },
//       {
//         protocol: "https",
//         hostname: "oaidalleapiprodscus.blob.core.windows.net",
//       },
//       {
//         protocol: "https",
//         hostname: "api.simpliauthor.com",
//       },
//       {
//         protocol: 'https',
//         hostname: 'picsum.photos',
//         port: '',
//         pathname: '/**',
//       },
//       {
//         protocol: 'https',
//         hostname: 'images.unsplash.com',
//         port: '',
//         pathname: '/**',
//       },
//     ],
//   },
//   webpack(config) {
//     // Prefer SVGR component imports for SVGs
//     config.module.rules.push({
//       test: /\.svg$/i,
//       issuer: /\.[jt]sx?$/,
//       resourceQuery: { not: [/url/] },
//       use: [
//         {
//           loader: "@svgr/webpack",
//           options: { svgo: true, titleProp: true, ref: true },
//         },
//       ],
//     });
//     // Allow URL imports via ?url when needed
//     config.module.rules.push({
//       test: /\.svg$/i,
//       type: "asset",
//       resourceQuery: /url/,
//     });

//     return config;
//   },
// };

// export default nextConfig;


/** @type {import("next").NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  reactCompiler: true,
  // cacheComponents: true,
  experimental: {
    serverActions: {
      allowedOrigins: [],
    },
  },


  images: {
    unoptimized: true,
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "simplicourseapi.ourdemoapps.com",
      },
      {
        protocol: "https",
        hostname: "app.simpliauthor.com",
      },
      {
        protocol: "https",
        hostname: "oaidalleapiprodscus.blob.core.windows.net",
      },
      {
        protocol: "https",
        hostname: "api.simpliauthor.com",
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
  },

  // serverExternalPackages: ["fflate", "jspdf", "html2pdf.js"],
};

module.exports = nextConfig;

