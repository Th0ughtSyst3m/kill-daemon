// Common Framer Motion variants for quick use

export const pageVariants = {
	initial: { opacity: 0, y: 12 },
	animate: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
	},
	exit: {
		opacity: 0,
		y: -12,
		transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
	},
}

export const fadeUp = (i = 0) => ({
	initial: { opacity: 0, y: 10 },
	animate: {
		opacity: 1,
		y: 0,
		transition: { delay: 0.05 * i, duration: 0.35, ease: [0.22, 1, 0.36, 1] },
	},
})

export const pop = {
	whileTap: { scale: 0.98 },
	whileHover: { scale: 1.015 },
}
