import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        mirror: {
          ink: "#0f1028",
          violet: "#8f7bff",
          mist: "#c9b8ff",
          aqua: "#70e1ff",
          blush: "#ffb6d5",
          silver: "#e9edf7",
          amber: "#ffb86b"
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glass: "0 24px 80px rgba(18, 21, 55, 0.34)",
        glow: "0 0 50px rgba(112, 225, 255, 0.24)"
      },
      animation: {
        breathe: "breathe 3.6s ease-in-out infinite",
        float: "float 6s ease-in-out infinite"
      },
      keyframes: {
        breathe: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.88" },
          "50%": { transform: "scale(1.045)", opacity: "1" }
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" }
        }
      }
    }
  },
  plugins: []
};

export default config;
