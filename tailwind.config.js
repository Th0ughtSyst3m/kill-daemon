/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/renderer-react/**/*.{html,js,jsx,ts,tsx}'],
	theme: {
		extend: {
			colors: {
				surface: {
					900: '#0f0f10',
					800: '#171719',
					700: '#202024',
				},
			},
			boxShadow: {
				soft: '0 10px 30px rgba(0,0,0,0.35)',
				glow: '0 0 0 0 rgba(16,185,129,0), 0 0 18px 2px rgba(16,185,129,0.35)',
			},
			borderRadius: {
				xl2: '1rem',
			},
			keyframes: {
				'fade-up': {
					'0%': { opacity: 0, transform: 'translateY(10px)' },
					'100%': { opacity: 1, transform: 'translateY(0)' },
				},
				'fade-down': {
					'0%': { opacity: 0, transform: 'translateY(-10px)' },
					'100%': { opacity: 1, transform: 'translateY(0)' },
				},
				shine: {
					'0%': { transform: 'translateX(-100%)' },
					'100%': { transform: 'translateX(200%)' },
				},
			},
			animation: {
				'fade-up': 'fade-up .35s cubic-bezier(.22,1,.36,1) forwards',
				'fade-down': 'fade-down .35s cubic-bezier(.22,1,.36,1) forwards',
				shine: 'shine .9s ease-out',
			},
		},
	},
	plugins: [],
}
