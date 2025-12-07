/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#0f172a", // Dark Slate
                secondary: "#334155",
                accent: "#3b82f6", // Blue
                surface: "#1e293b",
                background: "#020617",
                text: "#f8fafc",
                muted: "#94a3b8"
            }
        },
    },
    plugins: [],
}
