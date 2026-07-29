import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17211b",
        moss: "#4f6b4e",
        sage: "#dfe9de",
        wheat: "#f2e4c8",
        clay: "#b56d4a",
        river: "#1f7a8c",
        mist: "#f6f7f2",
      },
      boxShadow: {
        soft: "0 18px 45px rgba(23, 33, 27, 0.11)",
      },
    },
  },
  plugins: [],
};

export default config;
