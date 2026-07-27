import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "#FFFFFF",
          off: "#F8F9FC",
          muted: "#F1F2F8",
        },
        ink: {
          DEFAULT: "#1E2233",
          soft: "#4B5066",
          faint: "#8A8FA3",
        },
        brand: {
          blue: {
            DEFAULT: "#3B6EF6",
            light: "#6C93FF",
            dark: "#2451D6",
          },
          purple: {
            DEFAULT: "#A78BFA",
            light: "#C7B8FB",
            dark: "#8B6DF0",
          },
        },
        luxury: {
          charcoal: "#1B1E27",
          "charcoal-light": "#262B37",
          navy: "#0A0E1A",
          "navy-light": "#131A2C",
          gold: {
            DEFAULT: "#C9A66B",
            light: "#E7D3A3",
            dark: "#A9822E",
          },
        },
      },
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "var(--font-noto-thai)",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        soft: "0 4px 24px -8px rgba(30, 34, 51, 0.08)",
        card: "0 8px 30px -12px rgba(59, 110, 246, 0.18)",
        glow: "0 0 40px -8px rgba(167, 139, 250, 0.45)",
        gold: "0 12px 40px -12px rgba(201, 166, 107, 0.45)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #3B6EF6 0%, #A78BFA 100%)",
        "brand-gradient-soft":
          "linear-gradient(135deg, rgba(59,110,246,0.10) 0%, rgba(167,139,250,0.10) 100%)",
        "luxury-gradient": "linear-gradient(160deg, #1B1E27 0%, #0A0E1A 100%)",
        "gold-gradient": "linear-gradient(135deg, #E7D3A3 0%, #C9A66B 55%, #A9822E 100%)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px) translateX(0px)" },
          "50%": { transform: "translateY(-18px) translateX(8px)" },
        },
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(14px) rotate(6deg)" },
        },
        blob: {
          "0%, 100%": { borderRadius: "42% 58% 65% 35% / 45% 45% 55% 55%" },
          "50%": { borderRadius: "60% 40% 30% 70% / 55% 65% 35% 45%" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "float-slow": "floatSlow 9s ease-in-out infinite",
        blob: "blob 12s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
