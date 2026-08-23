import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        zest: {
          50: "#fff8e8",
          100: "#ffefc7",
          200: "#ffd780",
          300: "#ffc23d",
          400: "#ffb115",
          500: "#f7941e",
          600: "#d3720a",
          700: "#a6570b",
          800: "#82450f",
          900: "#6c3c12"
        }
      },
      boxShadow: {
        panel: "0 14px 40px rgba(28, 30, 36, 0.12)"
      }
    }
  },
  plugins: []
};

export default config;
