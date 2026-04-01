import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#0d1117",
          secondary: "#161b22",
          tertiary: "#21262d",
        },
        border: {
          DEFAULT: "#30363d",
        },
        accent: {
          green: "#3fb950",
          blue: "#58a6ff",
          red: "#f85149",
          yellow: "#d29922",
        },
      },
    },
  },
  plugins: [],
};

export default config;
