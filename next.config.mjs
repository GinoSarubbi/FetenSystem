/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // pdfjs-dist intenta resolver "canvas" (renderizado en Node) aunque acá
    // solo se usa para extraer texto en el navegador — nunca se importa en
    // runtime, pero webpack igual lo busca al bundlear.
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
