/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            colors: {
                primary: {
                    DEFAULT: '#4f46e5', // INDIGO-600 (SaaS Brand)
                    hover: '#4338ca',   // INDIGO-700
                    light: '#6366f1',   // INDIGO-500
                },
                danger: {
                    DEFAULT: '#e11d48', // ROSE-600 (Elegant Error)
                    hover: '#be123c',   // ROSE-700
                },
                success: {
                    DEFAULT: '#059669', // EMERALD-600 (Natural Success)
                    hover: '#047857',   // EMERALD-700
                },
                background: {
                    DEFAULT: '#020617', // SLATE-950 (Deep Blue-Black)
                    card: '#0f172a',    // SLATE-900 (Rich Dark Blue)
                    input: '#1e293b',   // SLATE-800
                    border: '#334155',  // SLATE-700 (Subtle Border)
                }
            }
        },
    },
    plugins: [],
}