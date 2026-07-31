import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#EFEDE7",
        "paper-dim": "#E4E1D8",
        ink: "#1F2420",
        "ink-soft": "#4A5048",
        pine: "#2F5233",
        "pine-deep": "#1E3A21",
        ochre: "#C17F3E",
        rule: "#CFCBBC",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
      },
      maxWidth: {
        prose: "68ch",
      },
    },
  },
  plugins: [],
};

export default config;
