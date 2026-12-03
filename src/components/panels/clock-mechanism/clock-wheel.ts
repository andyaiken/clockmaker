export interface WheelShape {
	teeth: number;
	x: number;
	y: number;
	phase: number;
}

export interface Wheel extends WheelShape {
	period: number;
	direction: 1 | -1;
}
