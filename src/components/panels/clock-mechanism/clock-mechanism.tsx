import * as stylex from '@stylexjs/stylex';
import { GOLD, GOLD_DARK, circlePath, escapeOutline, pitchRadius, polar, spokes } from './clock-gear.tsx';
import type { Wheel, WheelShape } from './clock-wheel.ts';
import { GearWheel } from './gear-wheel.tsx';
import { Jewel } from './jewel.tsx';
import { Screw } from './screw.tsx';
import { styles } from './clock-mechanism.styles.ts';
import { useId } from 'react';

// Decorative watch movement drawn inside the hole of the rotating clock ring.
// Uses the same 512 x 512 coordinate space as clock-ring.svg, so it lines up with the ring
// when given the same box; the movement is scaled down to stay well inside the ring's inner edge (r = 188).

const VIEW = 512;
const C = VIEW / 2;
const INNER_SCALE = 0.97;

// Seconds per revolution of the main wheel; every other wheel's speed follows from its tooth count
const MAIN_PERIOD = 120;
// The escapement beats once per second
const BEAT = 1;

// Positions a wheel so it meshes with the given parent wheel, in the direction of the given angle (degrees)
const meshWith = (parent: Wheel, teeth: number, angleDeg: number): Wheel => {
	const theta = (angleDeg * Math.PI) / 180;
	const distance = pitchRadius(parent.teeth) + pitchRadius(teeth);
	// Fraction of a tooth pitch at which the parent's teeth sit at the contact point...
	const turns = ((theta - parent.phase) * parent.teeth) / (2 * Math.PI);
	const fraction = turns - Math.floor(turns);
	// ...so the child must present a gap there
	const phase = theta + Math.PI - (((2 * Math.PI) / teeth) * (0.5 - fraction));
	return {
		teeth,
		x: parent.x + (distance * Math.cos(theta)),
		y: parent.y + (distance * Math.sin(theta)),
		phase,
		period: (parent.period * teeth) / parent.teeth,
		direction: parent.direction === 1 ? -1 : 1
	};
};

const MAIN: Wheel = { teeth: 40, x: C, y: C, phase: 0, period: MAIN_PERIOD, direction: 1 };
const THIRD = meshWith(MAIN, 15, -50);
const FOURTH = meshWith(THIRD, 10, 30);
const CENTRE = meshWith(MAIN, 24, 150);
const UPPER = meshWith(MAIN, 12, -100);
const LOWER = meshWith(MAIN, 18, 90);
const LOWER_IDLER = meshWith(LOWER, 10, 160);

// Successive planes show through the open spokes of the wheels above them; each is opaque, and the further back it is, the darker
const REAR_LAYERS: { brightness: number, period: number, direction: 1 | -1, wheels: WheelShape[] }[] = [
	{
		brightness: 0.70,
		period: 500,
		direction: -1,
		wheels: [
			{ teeth: 10, x: 380, y: 210, phase: 0.2 },
			{ teeth: 14, x: 196, y: 140, phase: 0.1 },
			{ teeth: 10, x: 300, y: 323, phase: 0 },
			{ teeth: 8, x: 196, y: 211, phase: 0.3 },
			{ teeth: 14, x: 373, y: 307, phase: 0.1 },
			{ teeth: 7, x: 298, y: 356, phase: 0 },
			{ teeth: 14, x: 192, y: 150, phase: 0.1 },
			{ teeth: 25, x: 130, y: 203, phase: 0.3 }
		]
	},
	{
		brightness: 0.75,
		period: 530,
		direction: 1,
		wheels: [
			{ teeth: 8, x: 256, y: 102, phase: 0.1 },
			{ teeth: 9, x: 349, y: 140, phase: 0.2 },
			{ teeth: 8, x: 402, y: 212, phase: 0 },
			{ teeth: 8, x: 407, y: 280, phase: 0.1 },
			{ teeth: 9, x: 353, y: 368, phase: 0.2 },
			{ teeth: 8, x: 280, y: 406, phase: 0 },
			{ teeth: 8, x: 209, y: 399, phase: 0.1 },
			{ teeth: 8, x: 146, y: 358, phase: 0.2 },
			{ teeth: 8, x: 104, y: 262, phase: 0 },
			{ teeth: 8, x: 126, y: 183, phase: 0.1 },
			{ teeth: 8, x: 172, y: 128, phase: 0.2 }
		]
	},
	{
		brightness: 0.80,
		period: 580,
		direction: -1,
		wheels: [
			{ teeth: 13, x: 125, y: 210, phase: 0.1 },
			{ teeth: 14, x: 196, y: 140, phase: 0.2 },
			{ teeth: 16, x: 300, y: 140, phase: 0 },
			{ teeth: 13, x: 380, y: 211, phase: 0.1 },
			{ teeth: 14, x: 373, y: 307, phase: 0.2 },
			{ teeth: 14, x: 298, y: 376, phase: 0 },
			{ teeth: 14, x: 192, y: 373, phase: 0.2 },
			{ teeth: 13, x: 130, y: 303, phase: 0.1 }
		]
	},
	{
		brightness: 0.85,
		period: 630,
		direction: 1,
		wheels: [
			{ teeth: 18, x: 190, y: 195, phase: 0.1 },
			{ teeth: 20, x: 285, y: 190, phase: 0.2 },
			{ teeth: 16, x: 354, y: 262, phase: 0 },
			{ teeth: 19, x: 290, y: 332, phase: 0.1 },
			{ teeth: 18, x: 190, y: 329, phase: 0.2 }
		]
	},
	{
		brightness: 0.90,
		period: 660,
		direction: -1,
		wheels: [
			{ teeth: 13, x: 246, y: 167, phase: 0.2 },
			{ teeth: 13, x: 147, y: 255, phase: 0 },
			{ teeth: 14, x: 350, y: 319, phase: 0.1 },
			{ teeth: 12, x: 244, y: 391, phase: 0.2 },
			{ teeth: 17, x: 313, y: 273, phase: 0.1 }
		]
	},
	{
		brightness: 0.95,
		period: 720,
		direction: 1,
		wheels: [
			{ teeth: 28, x: 208, y: 272, phase: 0.2 },
			{ teeth: 22, x: 312, y: 220, phase: 0.1 },
			{ teeth: 18, x: 260, y: 344, phase: 0.3 },
			{ teeth: 16, x: 154, y: 282, phase: 0 }
		]
	}
];

const REAR_METAL = { light: [ 0xb5, 0x8c, 0x43 ], dark: [ 0x62, 0x49, 0x22 ] };

// The rear metal colour at a given brightness (1 is unchanged, 0 is black)
const shade = (rgb: number[], brightness: number) => `rgb(${rgb.map(v => Math.round(v * brightness)).join(', ')})`;

const BALANCE = { x: 152, y: 162, radius: 40 };
const ESCAPE = { x: 352, y: 352, radius: 38, teeth: 15 };
const PALLET = { x: 381, y: 302 };

// Plate screws, placed in the gaps between the wheels
const SCREWS = [
	{ x: 100, y: 240, angle: 20 },
	{ x: 420, y: 240, angle: 75 },
	{ x: 300, y: 420, angle: -30 },
	{ x: 310, y: 92, angle: 110 },
	{ x: 200, y: 90, angle: 45 }
];

// A tight spiral, as for a balance spring
const hairspring = (turns: number, inner: number, outer: number) => {
	const steps = turns * 48;
	const points: string[] = [];
	for (let i = 0; i <= steps; ++i) {
		const t = i / steps;
		const a = t * turns * 2 * Math.PI;
		const r = inner + ((outer - inner) * t);
		points.push(`${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`);
	}
	return `M${points.join(' L')}`;
};

export const ClockMechanism = () => {
	const id = useId();
	const rearMetal = (index: number) => `${id}-rear-metal-${index}`;
	const bridge = `${id}-bridge`;
	const shadow = `${id}-shadow`;
	const escapeAngles = Array.from({ length: 8 }, (_, k) => k * 45);

	return (
		<svg {...stylex.props(styles.mechanism)} viewBox={`0 0 ${VIEW} ${VIEW}`} aria-hidden='true'>
			<defs>
				{
					REAR_LAYERS.map((layer, index) => (
						<linearGradient key={layer.brightness} id={rearMetal(index)} x1='0' y1='0' x2='1' y2='1'>
							<stop offset='0' stopColor={shade(REAR_METAL.light, layer.brightness)} />
							<stop offset='1' stopColor={shade(REAR_METAL.dark, layer.brightness)} />
						</linearGradient>
					))
				}
				<linearGradient id={bridge} x1='0' y1='0' x2='0.8' y2='1'>
					<stop offset='0' stopColor='#e1bb6e' />
					<stop offset='0.5' stopColor='#a57b35' />
					<stop offset='1' stopColor='#73501f' />
				</linearGradient>
				<filter id={shadow} x='-30%' y='-30%' width='160%' height='160%'>
					<feDropShadow dx='3' dy='5' stdDeviation='3' floodColor='#160f08' floodOpacity='0.8' />
				</filter>
			</defs>
			<g transform={`translate(${C} ${C}) scale(${INNER_SCALE}) translate(${-C} ${-C})`}>
				{/* Engraved rims */}
				<circle cx={C} cy={C} r={180} fill='none' stroke={GOLD_DARK} strokeWidth={2} />
				<circle cx={C} cy={C} r={172} fill='none' stroke={GOLD} strokeWidth={1.5} strokeDasharray='2 6' opacity={0.7} />
				<circle cx={C} cy={C} r={160} fill='none' stroke={GOLD_DARK} strokeWidth={1} opacity={0.6} />

				{REAR_LAYERS.map((layer, index) => (
					<g key={layer.brightness} transform={`translate(${C} ${C})`}>
						<g
							{...stylex.props(styles.moving, layer.direction === 1 ? styles.forward : styles.backward)}
							style={{ animationDuration: `${layer.period}s` }}
						>
							<g transform={`translate(${-C} ${-C})`}>
								{layer.wheels.map(wheel => (
									<GearWheel key={`${wheel.x}-${wheel.y}`} wheel={{ ...wheel, period: layer.period / 25, direction: layer.direction === 1 ? -1 : 1 }} spokeCount={5} fill={`url(#${rearMetal(index)})`} />
								))}
							</g>
						</g>
					</g>
				))}

				{/* Going train */}
				<g filter={`url(#${shadow})`}>
					<GearWheel wheel={MAIN} spokeCount={5} pinion={12} />
					<GearWheel wheel={CENTRE} spokeCount={4} pinion={8} />
					<GearWheel wheel={THIRD} spokeCount={3} pinion={7} />
					<GearWheel wheel={FOURTH} />
					<GearWheel wheel={UPPER} spokeCount={3} />
					<GearWheel wheel={LOWER} spokeCount={4} pinion={8} />
					<GearWheel wheel={LOWER_IDLER} />
				</g>

				{/* Escape wheel: advances one tooth per beat */}
				<g transform={`translate(${ESCAPE.x} ${ESCAPE.y})`}>
					<g
						{...stylex.props(styles.moving, styles.ticking)}
						style={{ animationDuration: `${ESCAPE.teeth * BEAT}s` }}
					>
						<path
							d={`${escapeOutline(ESCAPE.teeth, ESCAPE.radius)} ${circlePath(ESCAPE.radius * 0.62)}`}
							fill={GOLD}
							fillRule='evenodd'
						/>
						<g fill={GOLD}>
							<circle r={8} />
							{spokes(4, 8, ESCAPE.radius * 0.62, 5)}
						</g>
					</g>
				</g>

				{/* Pallet fork: rocks in time with the balance */}
				<g transform={`translate(${PALLET.x} ${PALLET.y})`}>
					<g
						{...stylex.props(styles.moving, styles.rocking)}
						style={{ animationDuration: `${2 * BEAT}s`, animationDelay: `${-BEAT / 2}s` }}
					>
						<g
							fill='none'
							stroke={GOLD}
							strokeWidth={5}
							strokeLinecap='round'
							transform={`rotate(${(Math.atan2(ESCAPE.y - PALLET.y, ESCAPE.x - PALLET.x) * 180) / Math.PI})`}
						>
							<path d='M0 0 L-30 0' />
							<path d='M27 -20 Q12 0 27 20' />
							<path d='M0 0 L27 -20 M0 0 L27 20' />
						</g>
					</g>
				</g>

				{/* Balance wheel and spring */}
				<g transform={`translate(${BALANCE.x} ${BALANCE.y})`}>
					<path
						d={hairspring(6, 6, BALANCE.radius * 0.72)}
						fill='none'
						stroke={GOLD}
						strokeWidth={1.2}
						opacity={0.8}
					/>
					<g
						{...stylex.props(styles.moving, styles.oscillating)}
						style={{ animationDuration: `${2 * BEAT}s`, animationDelay: `${-BEAT / 2}s` }}
					>
						<circle r={BALANCE.radius} fill='none' stroke={GOLD} strokeWidth={6} />
						<g fill={GOLD}>
							{spokes(3, 6, BALANCE.radius, 4)}
							{
								escapeAngles.map(a => {
									const [ x, y ] = polar(BALANCE.radius + 4, (a * Math.PI) / 180);
									return <circle key={a} cx={x} cy={y} r={3.5} />;
								})
							}
						</g>
					</g>
				</g>

				{/* Raised bridges hold the pivots above the wheels */}
				<g fill='none' strokeLinecap='round' strokeLinejoin='round' filter={`url(#${shadow})`}>
					<path d={`M${CENTRE.x} ${CENTRE.y} Q190 230 ${MAIN.x} ${MAIN.y} T${THIRD.x} ${THIRD.y}`} stroke={`url(#${bridge})`} strokeWidth={17} />
					<path d={`M${UPPER.x} ${UPPER.y} Q280 183 ${MAIN.x} ${MAIN.y} Q277 315 ${LOWER.x} ${LOWER.y}`} stroke={`url(#${bridge})`} strokeWidth={14} />
					<path d={`M${BALANCE.x} ${BALANCE.y} Q172 195 ${CENTRE.x} ${CENTRE.y}`} stroke={`url(#${bridge})`} strokeWidth={11} />
				</g>
				<g fill='none' stroke={GOLD} strokeWidth={1} strokeLinecap='round' opacity={0.7}>
					<path d={`M${CENTRE.x} ${CENTRE.y - 5} Q190 225 ${MAIN.x} ${MAIN.y - 5} T${THIRD.x} ${THIRD.y - 5}`} />
					<path d={`M${UPPER.x + 4} ${UPPER.y} Q284 183 ${MAIN.x + 4} ${MAIN.y} Q281 315 ${LOWER.x + 4} ${LOWER.y}`} />
				</g>
				{SCREWS.map(screw => <Screw key={`${screw.x}-${screw.y}`} {...screw} />)}

				{/* Jewelled pivots */}
				<Jewel x={MAIN.x} y={MAIN.y} r={8} />
				<Jewel x={CENTRE.x} y={CENTRE.y} />
				<Jewel x={THIRD.x} y={THIRD.y} />
				<Jewel x={FOURTH.x} y={FOURTH.y} r={4} />
				<Jewel x={UPPER.x} y={UPPER.y} r={4} />
				<Jewel x={LOWER.x} y={LOWER.y} r={5} />
				<Jewel x={LOWER_IDLER.x} y={LOWER_IDLER.y} r={4} />
				<Jewel x={ESCAPE.x} y={ESCAPE.y} r={5} />
				<Jewel x={PALLET.x} y={PALLET.y} r={4} />
				<Jewel x={BALANCE.x} y={BALANCE.y} r={5} />
			</g>
		</svg>
	);
};
