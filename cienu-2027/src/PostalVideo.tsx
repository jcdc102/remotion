import {loadFont as loadScript} from '@remotion/google-fonts/GreatVibes';
import {loadFont as loadSerif} from '@remotion/google-fonts/PlayfairDisplay';
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const {fontFamily: script} = loadScript('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: serif} = loadSerif('normal', {weights: ['400', '700'], subsets: ['latin']});
const {fontFamily: serifItalic} = loadSerif('italic', {weights: ['400'], subsets: ['latin']});

const RED = '#D21F2A';
const RED_DARK = '#A8141E';
const GREEN = '#0E7C5A';
const GREEN_DARK = '#0A5E44';
const ORANGE = '#EE7D1F';
const YELLOW = '#F5B400';
const GOLD = '#B98900';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

// Postal animada horizontal (1920×1080, 14 s) para Navidad y Año Nuevo.
// Misma estética de las postales fijas: tradicional, cálida y con el logo del CIENU al centro.
export const PostalVideo: React.FC<{tipo: 'navidad' | 'anio'}> = ({tipo}) => {
	const frame = useCurrentFrame();
	const {fps, width, height, durationInFrames} = useVideoConfig();
	const navidad = tipo === 'navidad';
	const R = 300;
	const box = R * 2 + 140;
	const vertical = height > width;
	const k = vertical ? 1.1 : navidad ? 0.95 : 0.88;
	const cx = width / 2;
	const cy = vertical ? 830 : navidad ? 500 : 480;

	const p = (from: number, len = 20) => interpolate(frame, [from, from + len], [0, 1], {...clamp, easing: ease});
	const sp = (from: number, damping = 12) => spring({frame: frame - from, fps, config: {damping, mass: 0.8}});
	const fadeOut = interpolate(frame, [durationInFrames - 20, durationInFrames - 1], [1, 0.0], clamp);

	// Luces cálidas desenfocadas que suben despacio y titilan
	const bokeh = Array.from({length: vertical ? 40 : 34}, (_, i) => {
		const x = random(`bx${i}`) * width;
		const y0 = random(`by${i}`) * height;
		const y = ((y0 - frame * (0.3 + random(`bv${i}`) * 0.6)) % height + height) % height;
		const r = 18 + random(`br${i}`) * 50;
		const tw = 0.6 + 0.4 * Math.sin(frame / 14 + i);
		return <circle key={i} cx={x} cy={y} r={r} fill={`url(#bk${i % 3})`} opacity={(0.08 + random(`bo${i}`) * 0.12) * tw * p(0, 30)} />;
	});

	// Guirnalda de foquitos (Navidad)
	const sag = (x: number) => (vertical ? 120 : 64) + Math.sin((x / width) * Math.PI) * (vertical ? 70 : 46);
	const cableP = p(6, 30);
	const nB = vertical ? 11 : 17;
	const bulbs = Array.from({length: nB}, (_, i) => {
		const x = 70 + (i / (nB - 1)) * (width - 140);
		const y = sag(x);
		const c = [RED, YELLOW, GREEN, ORANGE][i % 4];
		const on = interpolate(frame, [16 + i * 2.5, 22 + i * 2.5], [0, 1], clamp);
		const glow = on * (0.55 + 0.45 * Math.sin(frame / 9 + i * 1.7));
		const s = sp(14 + i * 2.5, 9);
		return (
			<g key={i} transform={`translate(${x} ${y}) rotate(${(i - nB / 2) * 2 + Math.sin(frame / 25 + i) * 3}) scale(${s})`}>
				<circle cy={34} r={46} fill={`url(#gl${i % 4})`} opacity={0.6 * glow} />
				<rect x={-7} y={0} width={14} height={12} rx={3} fill="#6B5A3A" />
				<path d="M0 10 C14 10 16 30 13 40 C10 50 4 56 0 56 C-4 56 -10 50 -13 40 C-16 30 -14 10 0 10Z" fill={c} opacity={0.55 + 0.45 * on} />
				<ellipse cx={-5} cy={28} rx={3.5} ry={8} fill="#fff" opacity={0.5} />
			</g>
		);
	});
	const cable = `M0 ${sag(0) - 30} ` + Array.from({length: 41}, (_, i) => `L${(i / 40) * width} ${sag((i / 40) * width)}`).join(' ');

	// Corona que se va formando alrededor del logo
	const leaves = Array.from({length: 72}, (_, i) => {
		const a = (i / 72) * Math.PI * 2;
		const layer = i % 3;
		const r = R + (layer - 1) * 22 + (random(`l${i}`) - 0.5) * 12;
		const x = Math.cos(a) * r;
		const y = Math.sin(a) * r;
		const rot = (a * 180) / Math.PI + 90 + (i % 2 ? 40 : -40);
		// crece desde abajo hacia los dos lados y se cierra arriba
		const order = Math.abs(((a - Math.PI / 2 + Math.PI * 3) % (Math.PI * 2)) - Math.PI) / Math.PI; // 0 abajo, 1 arriba
		const g = interpolate(frame, [24 + (1 - order) * 40, 36 + (1 - order) * 40], [0, 1], {...clamp, easing: ease});
		return <ellipse key={i} cx={x} cy={y} rx={15 * g} ry={38 * g} fill={layer === 1 ? GREEN : GREEN_DARK} transform={`rotate(${rot} ${x} ${y})`} />;
	});
	const berries = Array.from({length: 9}, (_, i) => {
		const a = (i / 9) * Math.PI * 2 - Math.PI / 2 + 0.35;
		const s = sp(72 + i * 4, 8);
		return (
			<g key={i} transform={`translate(${Math.cos(a) * (R + 8)} ${Math.sin(a) * (R + 8)}) scale(${s})`}>
				<circle cx={-10} cy={-6} r={11} fill={RED} />
				<circle cx={9} cy={-8} r={11} fill={RED} />
				<circle cx={0} cy={9} r={11} fill={RED_DARK} />
				<circle cx={-13} cy={-9} r={3} fill="#fff" opacity={0.6} />
			</g>
		);
	});
	const cones = Array.from({length: 6}, (_, i) => {
		const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
		const s = sp(66 + i * 3, 10);
		const x = Math.cos(a) * (R - 10);
		const y = Math.sin(a) * (R - 10);
		return <ellipse key={i} cx={x} cy={y} rx={13 * s} ry={20 * s} fill={GOLD} transform={`rotate(${(a * 180) / Math.PI} ${x} ${y})`} />;
	});
	const bowS = sp(100, 8);
	const sway = Math.sin(frame / 30) * 1.2;

	const wreath = (
		<svg width={box} height={box} viewBox={`${-box / 2} ${-box / 2} ${box} ${box}`} style={{position: 'absolute', inset: 0, transform: `rotate(${sway}deg)`}}>
			<circle r={(R - 50) * sp(10, 16)} fill="#fff" opacity={0.7} />
			{leaves}
			{cones}
			{berries}
			<g transform={`translate(0 ${R + 10}) scale(${bowS}) rotate(${Math.sin(frame / 18) * 2})`}>
				<path d="M0 0 C-70 -55 -115 15 -85 42 C-58 62 -22 22 0 0Z" fill={RED} />
				<path d="M0 0 C70 -55 115 15 85 42 C58 62 22 22 0 0Z" fill={RED} />
				<path d="M-8 6 L-42 100 L-18 88 L-6 110Z M8 6 L42 100 L18 88 L6 110Z" fill={RED_DARK} />
				<circle r={18} fill={RED_DARK} />
			</g>
		</svg>
	);

	// Sol dorado con rayos que salen (Año Nuevo)
	const rays = (
		<svg width={box} height={box} viewBox={`${-box / 2} ${-box / 2} ${box} ${box}`} style={{position: 'absolute', inset: 0}}>
			<circle r={(R - 20) * sp(8, 16)} fill="#fff" opacity={0.75} />
			<g transform={`rotate(${frame * 0.15})`}>
				{Array.from({length: 36}, (_, i) => {
					const a = (i / 36) * Math.PI * 2;
					const g = p(24 + (i % 6) * 3, 22);
					const pulse = 1 + 0.06 * Math.sin(frame / 10 + i);
					const r1 = R - 6;
					const r2 = r1 + ((i % 2 ? 30 : 60) * g * pulse);
					return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} stroke={[GOLD, YELLOW, ORANGE][i % 3]} strokeWidth={4} strokeLinecap="round" />;
				})}
			</g>
			<circle r={R - 14} fill="none" stroke={GOLD} strokeWidth={3} strokeDasharray={2 * Math.PI * (R - 14)} strokeDashoffset={2 * Math.PI * (R - 14) * (1 - p(14, 30))} />
			<circle r={R - 26} fill="none" stroke={GOLD} strokeWidth={1.5} opacity={0.6 * p(30, 20)} />
			{Array.from({length: 12}, (_, i) => {
				const a = (i / 12) * Math.PI * 2 + 0.13;
				const s = sp(50 + i * 3, 8);
				return <circle key={i} cx={Math.cos(a) * (R + 95)} cy={Math.sin(a) * (R + 95)} r={7 * s} fill={[RED, GREEN, ORANGE, YELLOW][i % 4]} />;
			})}
		</svg>
	);

	// Confeti que cae (Año Nuevo, tras aparecer el 2027)
	const confetti = Array.from({length: 70}, (_, i) => {
		const start = 150 + random(`cs${i}`) * 30;
		if (frame < start) return null;
		const t = frame - start;
		const x = random(`cx${i}`) * width + Math.sin(t / 12 + i) * 30;
		const y = -40 + t * (4 + random(`cv${i}`) * 4);
		const s = 10 + random(`cz${i}`) * 12;
		return <rect key={i} x={x} y={y} width={s} height={s * 0.45} rx={2} fill={[RED, GREEN, ORANGE, YELLOW][i % 4]} transform={`rotate(${t * (3 + (i % 5))} ${x} ${y})`} opacity={0.9} />;
	});

	// Texto manuscrito que aparece de izquierda a derecha, como si se escribiera
	const write = (from: number, len: number) => `inset(-20% ${100 - 100 * p(from, len)}% -20% -5%)`;

	const logoS = sp(navidad ? 58 : 46, 13);
	const subP = p(navidad ? 165 : 185, 24);
	const logosP = p(205, 24);

	const year = (
		<div style={{display: 'flex', fontWeight: 700, fontSize: 210, lineHeight: 1, letterSpacing: -4}}>
			{'2027'.split('').map((d, i) => {
				const s2 = sp(132 + i * 6, 9);
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							opacity: s2 > 0.01 ? 1 : 0,
							transform: `translateY(${(1 - s2) * 60}px) scale(${0.6 + 0.4 * s2})`,
							background: `linear-gradient(180deg, ${[RED, ORANGE, ORANGE, YELLOW][i]}, ${[ORANGE, ORANGE, YELLOW, GOLD][i]})`,
							WebkitBackgroundClip: 'text',
							backgroundClip: 'text',
							color: 'transparent',
							paddingRight: 4,
						}}
					>
						{d}
					</span>
				);
			})}
		</div>
	);

	const divider = (w: number) => (
		<div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22}}>
			<div style={{width: 110 * w, height: 2, background: GOLD}} />
			<div style={{color: GOLD, fontSize: 28, opacity: w}}>✦</div>
			<div style={{width: 110 * w, height: 2, background: GOLD}} />
		</div>
	);

	return (
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #FFF9EE 0%, #FBEFD9 60%, #F3DFBC 100%)', color: '#3A2E22', fontFamily: serif, opacity: fadeOut}}>
			<Audio src={staticFile(`postal/${navidad ? 'navidad' : 'anio'}.wav`)} volume={0.9} />
			{navidad ? (
				<Sequence from={58} layout="none">
					<Audio src={staticFile('sfx/ding.wav')} volume={0.12} />
				</Sequence>
			) : (
				<Sequence from={150} layout="none">
					<Audio src={staticFile('sfx/pop.wav')} volume={0.2} />
				</Sequence>
			)}

			<svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
				<defs>
					{[YELLOW, ORANGE, '#FFD27A'].map((c, i) => (
						<radialGradient key={c} id={`bk${i}`}>
							<stop offset="0%" stopColor={c} stopOpacity={1} />
							<stop offset="70%" stopColor={c} stopOpacity={0.8} />
							<stop offset="100%" stopColor={c} stopOpacity={0} />
						</radialGradient>
					))}
					{[RED, YELLOW, GREEN, ORANGE].map((c, i) => (
						<radialGradient key={c} id={`gl${i}`}>
							<stop offset="0%" stopColor={c} stopOpacity={0.9} />
							<stop offset="100%" stopColor={c} stopOpacity={0} />
						</radialGradient>
					))}
				</defs>
				<g>{bokeh}</g>
				{navidad ? (
					<>
						<path d={cable} stroke="#5A4A30" strokeWidth={3} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cableP} />
						{bulbs}
					</>
				) : null}
			</svg>

			{/* Marco dorado doble que se dibuja */}
			<div style={{position: 'absolute', inset: 40, border: `3px solid ${GOLD}`, opacity: p(0, 24), transform: `scale(${1.02 - 0.02 * p(0, 24)})`}} />
			<div style={{position: 'absolute', inset: 54, border: `1.5px solid ${GOLD}`, opacity: 0.6 * p(8, 24)}} />

			{/* Centro: corona o sol con el logo */}
			<div style={{position: 'absolute', left: cx - box / 2, top: cy - box / 2, width: box, height: box, transform: `scale(${k})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				{navidad ? wreath : rays}
				<Img src={staticFile('logo.png')} style={{position: 'relative', width: 470, transform: `scale(${logoS})`, opacity: Math.min(1, logoS * 1.5)}} />
			</div>

			{vertical ? (
				navidad ? (
					<div style={{position: 'absolute', left: 0, right: 0, top: 1265, textAlign: 'center', fontFamily: script, fontSize: 150, lineHeight: 1.2, color: RED, clipPath: write(112, 40)}}>Feliz Navidad</div>
				) : (
					<>
						<div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: script, fontSize: 124, lineHeight: 1.2, color: GREEN, clipPath: write(80, 40)}}>Feliz Año Nuevo</div>
						<div style={{position: 'absolute', left: 0, right: 0, top: 1270, display: 'flex', justifyContent: 'center'}}>{year}</div>
					</>
				)
			) : navidad ? (
				<>
					<div style={{position: 'absolute', left: 90, width: 520, top: cy - 120, textAlign: 'center', fontFamily: script, fontSize: 200, lineHeight: 1.1, color: RED, clipPath: write(112, 26)}}>Feliz</div>
					<div style={{position: 'absolute', right: 70, width: 560, top: cy - 120, textAlign: 'center', fontFamily: script, fontSize: 176, lineHeight: 1.25, color: RED, clipPath: write(134, 30)}}>Navidad</div>
				</>
			) : (
				<>
					<div style={{position: 'absolute', left: 80, width: 560, top: cy - 170, textAlign: 'center', fontFamily: script, fontSize: 150, lineHeight: 1.15, color: GREEN, clipPath: write(90, 40)}}>
						Feliz
						<br />
						Año Nuevo
					</div>
					<div style={{position: 'absolute', right: 80, width: 560, top: cy - 130, display: 'flex', justifyContent: 'center'}}>{year}</div>
				</>
			)}

			<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? (navidad ? 1470 : 1520) : 870, textAlign: 'center', fontFamily: serifItalic, fontStyle: 'italic', fontSize: vertical ? 46 : 42, lineHeight: 1.35, opacity: subP, transform: `translateY(${(1 - subP) * 16}px)`}}>
				{navidad ? (
					vertical ? (
						<>
							Hoy la única tarea es disfrutar.
							<br />Gracias por ser parte de esta comunidad.
						</>
					) : (
						'Hoy la única tarea es disfrutar. Gracias por ser parte de esta comunidad.'
					)
				) : (
					'Gracias por caminar con nosotros.'
				)}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 1640 : 940}}>{divider(p(180, 24))}</div>

			<div style={{position: 'absolute', bottom: vertical ? 110 : 70, left: vertical ? 120 : 110, right: vertical ? 120 : 110, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: logosP}}>
				{['ridmae.png', 'cuc.png', 'cualtos.png'].map((f) => (
					<Img key={f} src={staticFile(f)} style={{height: f === 'ridmae.png' ? 50 : 58}} />
				))}
			</div>

			{navidad ? null : (
				<svg width={width} height={height} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
					{confetti}
				</svg>
			)}
		</AbsoluteFill>
	);
};
