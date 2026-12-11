import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadMono} from '@remotion/google-fonts/IBMPlexMono';
import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Easing,
	Img,
	interpolate,
	Sequence,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';

const {fontFamily: sans} = loadMontserrat('normal', {weights: ['500', '700', '800'], subsets: ['latin']});
const {fontFamily: mono} = loadMono('normal', {weights: ['500', '700'], subsets: ['latin']});

// Paleta oficial del plan CIENU 2027
const RED = '#D21F2A';
const GREEN = '#0E7C5A';
const ORANGE = '#EE7D1F';
const YELLOW = '#F5B400';
const INK = '#1E2430';
const BG = '#FFFFFF';
const RED_TINT = '#FBE9EB';
const GREEN_TINT = '#E8F3EE';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const FOOTER = '9 AL 12 DE JUNIO DE 2027\nRESÚMENES HASTA EL 16 DE ENERO';
const URL = 'cienu-cualtos.udg.mx';

// Momentos clave (frames, 30 fps)
const T = {
	headline: 40,
	cardA: 95,
	cardB: 125,
	tapA: 185,
	tapB: 245,
	footer: 300,
	button: 335,
};

// Voz en off (public/modalidad/vo/NN.wav): [segundo de inicio, duración]
const voice: [number, number][] = [
	[1.2, 1.55], // ¿Presencial o virtual?
	[2.75, 1.05], // ¡Tú eliges!
	[3.6, 1.9], // Presenta tu ponencia en Puerto Vallarta…
	[5.4, 2.58], // …o participa desde tu ciudad, sin viajar.
	[8.3, 1.83], // Las dos modalidades cuentan.
	[10.1, 5.01], // Envía tu resumen… y elige tu modalidad al registrarte.
];

// Efectos de sonido: [frame, archivo, volumen]
const sfx: [number, string, number][] = [
	[0, 'whoosh', 0.55],
	[8, 'pop', 0.6],
	[24, 'mouse-click', 0.2],
	[T.headline, 'whoosh', 0.35],
	[T.headline + 28, 'impact', 0.55],
	[T.cardA, 'whip', 0.45],
	[T.cardA + 12, 'pop', 0.45],
	[T.cardB, 'whip', 0.45],
	[T.cardB + 12, 'switch', 0.4],
	[T.tapA, 'mouse-click', 0.5],
	[T.tapA + 4, 'ding', 0.25],
	[T.tapB, 'mouse-click', 0.5],
	[T.tapB + 4, 'ding', 0.25],
	...Array.from({length: 12}, (_, i): [number, string, number] => [T.footer + 2 + i * 2, 'mouse-click', 0.12]),
	[T.button, 'whoosh', 0.4],
	...Array.from({length: 7}, (_, i): [number, string, number] => [T.button + 14 + i * 3, 'mouse-click', 0.14]),
	[T.button + 45, 'ding', 0.4],
];

const PinIcon: React.FC<{color: string; size: number}> = ({color, size}) => (
	<svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" stroke={color} strokeWidth="1.8" />
		<circle cx="12" cy="9" r="2.6" stroke={color} strokeWidth="1.8" />
	</svg>
);

const ScreenIcon: React.FC<{color: string; size: number; glow: number}> = ({color, size, glow}) => (
	<svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<rect x="3" y="4" width="18" height="12" rx="2" stroke={color} strokeWidth="1.8" fill={color} fillOpacity={glow * 0.18} />
		<path d="M9 20h6M12 16v4" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
	</svg>
);

const Check: React.FC<{color: string; p: number}> = ({color, p}) => (
	<div
		style={{
			position: 'absolute',
			right: 34,
			top: 34,
			width: 64,
			height: 64,
			borderRadius: 32,
			background: color,
			display: 'grid',
			placeItems: 'center',
			transform: `scale(${p})`,
			boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
		}}
	>
		<svg width="34" height="34" viewBox="0 0 24 24" fill="none">
			<path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="24" strokeDashoffset={24 * (1 - p)} />
		</svg>
	</div>
);

export const Modalidad: React.FC<{sinVoz?: boolean}> = ({sinVoz = false}) => {
	const activeVoice = sinVoz ? [] : voice;
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const barP = interpolate(frame, [0, 22], [0, 1], {...clamp, easing: ease});
	const bar = (
		<div style={{display: 'flex', height: 16, width: '100%'}}>
			{[RED, GREEN, ORANGE, YELLOW].map((c, i) => (
				<div key={c} style={{flex: 1, background: c, transform: `scaleX(${interpolate(barP, [i * 0.15, i * 0.15 + 0.55], [0, 1], clamp)})`, transformOrigin: 'left'}} />
			))}
		</div>
	);

	const logoS = spring({frame: frame - 6, fps, config: {damping: 13}});
	const label = 'MODALIDAD';
	const labelChars = Math.floor(interpolate(frame, [20, 34], [0, label.length], clamp));

	// Titular palabra por palabra
	const words = [
		{w: '¿Presencial', red: false, at: T.headline},
		{w: 'o', red: false, at: T.headline + 6},
		{w: 'virtual?', red: false, at: T.headline + 12},
		{w: 'Tú', red: true, at: T.headline + 26},
		{w: 'eliges.', red: true, at: T.headline + 30},
	];
	const underline = interpolate(frame, [T.headline + 36, T.headline + 54], [0, 1], {...clamp, easing: ease});

	const card = (start: number, fromLeft: boolean) => {
		const p = interpolate(frame, [start, start + 22], [0, 1], {...clamp, easing: ease});
		return {opacity: p, transform: `translateX(${(1 - p) * (fromLeft ? -140 : 140)}px)`};
	};
	const pinDrop = spring({frame: frame - T.cardA - 8, fps, config: {damping: 9, stiffness: 140}});
	const screenGlow = frame > T.cardB + 10 ? 0.5 + 0.5 * Math.sin((frame - T.cardB) / 5) : 0;

	// "Tú eliges": un dedo toca cada tarjeta
	const tapA = spring({frame: frame - T.tapA, fps, config: {damping: 12}});
	const tapB = spring({frame: frame - T.tapB, fps, config: {damping: 12}});
	const pressA = frame >= T.tapA && frame < T.tapA + 8 ? 0.97 : 1;
	const pressB = frame >= T.tapB && frame < T.tapB + 8 ? 0.97 : 1;
	const fingerIn = interpolate(frame, [T.tapA - 25, T.tapA - 5], [0, 1], {...clamp, easing: ease});
	const fingerOut = interpolate(frame, [T.tapB + 25, T.tapB + 40], [1, 0], clamp);
	// Posición del dedo: primero sobre Presencial, luego sobre Virtual
	const fingerY = interpolate(frame, [T.tapA - 25, T.tapA, T.tapB - 22, T.tapB], [1500, 1000, 1000, 1390], {...clamp, easing: ease});
	const fingerX = interpolate(frame, [T.tapA - 25, T.tapA, T.tapB - 22, T.tapB], [820, 760, 760, 760], {...clamp, easing: ease});
	const fingerPress = (frame >= T.tapA - 2 && frame < T.tapA + 6) || (frame >= T.tapB - 2 && frame < T.tapB + 6) ? 0.88 : 1;

	const footerChars = Math.floor(interpolate(frame, [T.footer, T.footer + 28], [0, FOOTER.length], clamp));
	const btnP = interpolate(frame, [T.button, T.button + 18], [0, 1], {...clamp, easing: ease});
	const urlChars = Math.floor(interpolate(frame, [T.button + 14, T.button + 34], [0, URL.length], clamp));
	const pulse = frame > T.button + 50 ? 1 + Math.sin((frame - T.button - 50) / 7) * 0.025 : 1;

	const cardBase: React.CSSProperties = {
		position: 'relative',
		borderRadius: 28,
		padding: '38px 44px',
		display: 'flex',
		gap: 34,
		alignItems: 'flex-start',
	};

	return (
		<AbsoluteFill style={{background: BG, fontFamily: sans, color: INK, overflow: 'hidden'}}>
			<Audio
				src={staticFile('music.wav')}
				volume={(f) => {
					let duck = 0;
					for (const [st, len] of activeVoice) {
						duck = Math.max(duck, interpolate(f, [st * 30 - 6, st * 30, (st + len) * 30, (st + len) * 30 + 10], [0, 1, 1, 0], clamp));
					}
					return 0.6 - duck * 0.25;
				}}
			/>
			{activeVoice.map(([st], i) => (
				<Sequence key={`vo${i}`} from={Math.round(st * 30)} layout="none">
					<Audio src={staticFile(`modalidad/vo/${String(i).padStart(2, '0')}.wav`)} volume={1} />
				</Sequence>
			))}
			{sfx.map(([f, file, v], i) => (
				<Sequence key={i} from={f} layout="none">
					<Audio src={staticFile(`sfx/${file}.wav`)} volume={v} />
				</Sequence>
			))}

			<div style={{position: 'absolute', top: 0, left: 0, right: 0}}>{bar}</div>
			<div style={{position: 'absolute', bottom: 0, left: 0, right: 0}}>{bar}</div>

			<div style={{position: 'absolute', inset: 0, padding: '110px 90px 0 90px', display: 'flex', flexDirection: 'column'}}>
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
				<Img src={staticFile('logo.png')} style={{width: 420, transform: `scale(${logoS})`, transformOrigin: 'left center', opacity: logoS}} />
				<div style={{marginTop: 30, fontFamily: mono, fontWeight: 500, fontSize: 30, color: '#5B6575', opacity: interpolate(frame, [20, 36], [0, 1], clamp)}}>@cienuridmae</div>
				</div>

				<div style={{marginTop: 70, fontFamily: mono, fontWeight: 700, fontSize: 38, letterSpacing: 6, color: RED, height: 50}}>
					{label.slice(0, labelChars)}
					<span style={{opacity: frame < 60 && Math.floor(frame / 8) % 2 === 0 && frame > 18 ? 1 : 0}}>▍</span>
				</div>

				<div style={{marginTop: 18, fontWeight: 800, fontSize: 112, lineHeight: 1.02, letterSpacing: -3, position: 'relative'}}>
					{words.map(({w, red, at}, i) => {
						const s = spring({frame: frame - at, fps, config: {damping: red ? 10 : 16, mass: 0.7}});
						return (
							<span
								key={w}
								style={{
									display: 'inline-block',
									marginRight: 28,
									color: red ? RED : INK,
									opacity: Math.min(1, s * 1.5),
									transform: `translateY(${(1 - s) * 50}px) scale(${red ? 0.7 + 0.3 * s : 1})`,
									transformOrigin: 'left bottom',
									position: 'relative',
								}}
							>
								{w}
								{i === 4 ? (
									<span style={{position: 'absolute', left: -4, right: 6, bottom: -6, height: 12, borderRadius: 6, background: YELLOW, transform: `scaleX(${underline})`, transformOrigin: 'left', zIndex: -1}} />
								) : null}
							</span>
						);
					})}
				</div>

				<div style={{marginTop: 54, display: 'flex', flexDirection: 'column', gap: 30}}>
					<div style={{...cardBase, background: RED_TINT, ...card(T.cardA, true), transform: `${card(T.cardA, true).transform} scale(${pressA})`, boxShadow: tapA > 0.05 ? `0 0 0 ${6 * tapA}px ${RED}` : 'none'}}>
						<div style={{flexShrink: 0, transform: `translateY(${(1 - pinDrop) * -60}px)`, opacity: Math.min(1, pinDrop * 2)}}>
							<PinIcon color={RED} size={84} />
						</div>
						<div>
							<div style={{fontWeight: 800, fontSize: 64, color: RED, letterSpacing: -1}}>Presencial</div>
							<div style={{fontWeight: 500, fontSize: 38, lineHeight: 1.35, marginTop: 12}}>Presenta tu ponencia en CUCosta, Puerto Vallarta, y convive con colegas de toda la red.</div>
						</div>
						<Check color={RED} p={tapA} />
					</div>
					<div style={{...cardBase, background: GREEN_TINT, ...card(T.cardB, false), transform: `${card(T.cardB, false).transform} scale(${pressB})`, boxShadow: tapB > 0.05 ? `0 0 0 ${6 * tapB}px ${GREEN}` : 'none'}}>
						<div style={{flexShrink: 0}}><ScreenIcon color={GREEN} size={84} glow={screenGlow} /></div>
						<div>
							<div style={{fontWeight: 800, fontSize: 64, color: INK, letterSpacing: -1}}>Virtual</div>
							<div style={{fontWeight: 500, fontSize: 38, lineHeight: 1.35, marginTop: 12}}>Participa desde tu ciudad, sin viajar, y comparte tu experiencia en el mismo congreso.</div>
						</div>
						<Check color={GREEN} p={tapB} />
					</div>
				</div>

				<div style={{marginTop: 50, fontFamily: mono, fontWeight: 500, fontSize: 30, lineHeight: 1.5, letterSpacing: 2, color: INK, height: 92, whiteSpace: 'pre-line'}}>
					{FOOTER.slice(0, footerChars)}
				</div>

				<div
					style={{
						marginTop: 34,
						alignSelf: 'flex-start',
						background: GREEN,
						color: '#fff',
						borderRadius: 999,
						padding: '30px 56px',
						opacity: btnP > 0 ? 1 : 0,
						transform: `scale(${(0.6 + 0.4 * btnP) * pulse})`,
						transformOrigin: 'left center',
						minWidth: 300 + 520 * btnP,
					}}
				>
					<div style={{fontWeight: 800, fontSize: 44}}>Elige tu modalidad al registrarte</div>
					<div style={{fontFamily: mono, fontWeight: 700, fontSize: 36, marginTop: 6, height: 44}}>{URL.slice(0, urlChars)}</div>
				</div>

			</div>

			{/* Dedo que "elige" */}
			<div
				style={{
					position: 'absolute',
					left: fingerX,
					top: fingerY,
					width: 120,
					height: 120,
					opacity: fingerIn * fingerOut,
					transform: `scale(${fingerPress})`,
					filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.25))',
				}}
			>
				<svg viewBox="0 0 24 24" width="120" height="120">
					<path
						d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10h.5V8.5a1.5 1.5 0 0 1 3 0V10h.5v-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.2a6 6 0 0 1-4.6-2.2L4.3 15.2a1.5 1.5 0 0 1 2.3-1.9L9 16Z"
						fill="#FFFFFF"
						stroke={INK}
						strokeWidth="1.3"
						strokeLinejoin="round"
					/>
				</svg>
			</div>
		</AbsoluteFill>
	);
};
