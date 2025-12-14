/** @type {import('tailwindcss').Config} */
import { platformSelect } from "nativewind/theme";

module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
      colors: {
        'custom-violet':'#8262da',
      },
      fontFamily: {
        example: ["Georgia"],
        system: platformSelect({
          ios: "Georgia",
          android: "Georgia",
          default: "ui-sans-serif",
        }),
      },
    }
  },
  plugins: [],
}