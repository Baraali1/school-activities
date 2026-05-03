import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        school: {
          primary: "#4f46e5", // Indigo (More vibrant)
          secondary: "#06b6d4", // Cyan
          accent: "#f43f5e", // Rose
          light: "#f8fafc",
          dark: "#0f172a",
        },
      },
      fontFamily: {
        arabic: ["var(--font-cairo)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
