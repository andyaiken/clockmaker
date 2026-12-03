import * as stylex from '@stylexjs/stylex';

const spinForward = stylex.keyframes({
	from: { transform: 'rotate(0deg)' },
	to: { transform: 'rotate(360deg)' }
});

const spinBackward = stylex.keyframes({
	from: { transform: 'rotate(0deg)' },
	to: { transform: 'rotate(-360deg)' }
});

const oscillate = stylex.keyframes({
	'0%': { transform: 'rotate(-120deg)' },
	'50%': { transform: 'rotate(120deg)' },
	'100%': { transform: 'rotate(-120deg)' }
});

const rock = stylex.keyframes({
	'0%': { transform: 'rotate(-7deg)' },
	'50%': { transform: 'rotate(7deg)' },
	'100%': { transform: 'rotate(-7deg)' }
});

export const styles = stylex.create({
	mechanism: {
		position: 'absolute',
		left: '26%',
		top: '26%',
		width: '48%',
		height: '48%',
		pointerEvents: 'none',
		transition: 'opacity 300ms ease-in-out'
	},
	moving: {
		transformOrigin: '0px 0px',
		animationIterationCount: 'infinite',
		animationPlayState: {
			'default': 'running',
			'@media (prefers-reduced-motion: reduce)': 'paused'
		}
	},
	forward: {
		animationName: spinForward,
		animationTimingFunction: 'linear'
	},
	backward: {
		animationName: spinBackward,
		animationTimingFunction: 'linear'
	},
	ticking: {
		animationName: spinForward,
		animationTimingFunction: 'steps(15)'
	},
	oscillating: {
		animationName: oscillate,
		animationTimingFunction: 'ease-in-out'
	},
	rocking: {
		animationName: rock,
		animationTimingFunction: 'ease-in-out'
	}
});
