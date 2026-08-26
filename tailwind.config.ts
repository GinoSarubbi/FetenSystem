import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#F4F7FC",
        surface: "#FFFFFF",
        ink: "#1E293B",
        primary: "#3B6CF0",
        "primary-light": "#CFE0FB",
        ok: "#16A34A",
        "ok-light": "#DCFCE7",
      },
      fontFamily: {
        sans: ["Poppins", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(30, 41, 59, 0.06), 0 4px 16px rgba(59, 108, 240, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
