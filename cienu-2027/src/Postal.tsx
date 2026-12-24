import {loadFont as loadScript} from '@remotion/google-fonts/GreatVibes';
import {loadFont as loadSerif} from '@remotion/google-fonts/PlayfairDisplay';
import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useVideoConfig} from 'remotion';

const {fontFamily: script} = loadScript('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: serif} = loadSerif('normal', {weights: ['400', '700'], subsets: ['latin']});
const {fontFamily: serifItalic} = loadSerif('italic', {weights: ['400'], subsets: ['latin']});

const RED = '#D21F2A';
const GREEN = '#0E7C5A';
const ORANGE = '#EE7D1F';
const YELLOW = '#F5B400';
const GOLD = '#B98900';
const CREAM = '#FBF8F1';

// Postal clásica, con poco texto: Navidad y Año Nuevo. Publicación 1080×1350 e historia 1080×1920.
export const Postal: React.FC<{tipo: 'navidad' | 'anio'}> = ({tipo}) => {
	const {width, height} = useVideoConfig();
	const story = height > 1500;
	const navidad = tipo === 'navidad';
	const m = 48; // margen del marco

	// Corona de hojas con frutos y estrella, en los colores de la marca
	const R = story ? 230 : 200;
	const leaves = Array.from({length: 44}, (_, i) => {
		const a = (i / 44) * Math.PI * 2;
		const r = R + (random(`l${i}`) - 0.5) * 22;
		const x = Math.cos(a) * r;
		const y = Math.sin(a) * r;
		const rot = (a * 180) / Math.PI + 90 + (i % 2 ? 35 : -35);
		return <ellipse key={i} cx={x} cy={y} rx={14} ry={34} fill={i % 3 === 0 ? '#0A5E44' : GREEN} transform={`rotate(${rot} ${x} ${y})`} />;
	});
	const berries = Array.from({length: 14}, (_, i) => {
		const a = (i / 14) * Math.PI * 2 + 0.2;
		const r = R + (i % 2 ? 16 : -14);
		return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={11} fill={i % 4 === 3 ? ORANGE : RED} />;
	});
	const wreath = (
		<svg width={R * 2 + 120} height={R * 2 + 120} viewBox={`${-R - 60} ${-R - 60} ${R * 2 + 120} ${R * 2 + 120}`}>
			{leaves}
			{berries}
			{/* moño */}
			<g transform={`translate(0 ${R + 6})`}>
				<path d="M0 0 C-50 -40 -80 10 -60 30 C-40 45 -15 15 0 0Z" fill={RED} />
				<path d="M0 0 C50 -40 80 10 60 30 C40 45 15 15 0 0Z" fill={RED} />
				<path d="M-6 4 L-30 70 L-12 62 L-4 78Z M6 4 L30 70 L12 62 L4 78Z" fill="#A8141E" />
				<circle r={13} fill="#A8141E" />
			</g>
			<path transform={`translate(0 ${-R}) scale(2.2)`} d="M0 -16 4.7 -5.2 16 -4.9 7.1 2.3 10.2 13.4 0 6.9 -10.2 13.4 -7.1 2.3 -16 -4.9 -4.7 -5.2Z" fill={YELLOW} stroke={GOLD} strokeWidth={0.8} />
		</svg>
	);

	const divider = (
		<div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22}}>
			<div style={{width: 120, height: 2, background: GOLD}} />
			<div style={{color: GOLD, fontSize: 30}}>✦</div>
			<div style={{width: 120, height: 2, background: GOLD}} />
		</div>
	);

	return (
		<AbsoluteFill style={{background: CREAM, color: '#1E2430', fontFamily: serif}}>
			{/* Marco doble dorado y esquinas en colores de la marca */}
			<div style={{position: 'absolute', inset: m, border: `3px solid ${GOLD}`}} />
			<div style={{position: 'absolute', inset: m + 14, border: `1.5px solid ${GOLD}`, opacity: 0.7}} />
			{[
				[m - 9, m - 9, RED],
				[width - m - 9, m - 9, GREEN],
				[m - 9, height - m - 9, ORANGE],
				[width - m - 9, height - m - 9, YELLOW],
			].map(([x, y, c]) => (
				<div key={`${x}-${y}`} style={{position: 'absolute', left: x as number, top: y as number, width: 18, height: 18, background: c as string, transform: 'rotate(45deg)'}} />
			))}

			<div style={{position: 'absolute', inset: m + 14, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: story ? 110 : 60}}>
				<Img src={staticFile('logo.png')} style={{width: story ? 280 : 240}} />

				{navidad ? (
					<>
						<div style={{marginTop: story ? 150 : 30, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
							{wreath}
						</div>
						<div style={{marginTop: story ? 40 : 10, fontFamily: script, fontSize: story ? 150 : 140, lineHeight: 1.1, color: RED, whiteSpace: 'nowrap'}}>Feliz Navidad</div>
						<div style={{marginTop: story ? 26 : 16, fontFamily: serifItalic, fontStyle: 'italic', fontSize: story ? 54 : 46, color: GREEN}}>y próspero 2027</div>
					</>
				) : (
					<>
						<div style={{marginTop: story ? 300 : 170, fontFamily: script, fontSize: story ? 130 : 124, lineHeight: 1.1, color: GREEN, whiteSpace: 'nowrap'}}>Feliz Año Nuevo</div>
						<div
							style={{
								marginTop: story ? 10 : 0,
								fontWeight: 700,
								fontSize: story ? 330 : 290,
								lineHeight: 1,
								letterSpacing: -6,
								background: `linear-gradient(90deg, ${RED}, ${ORANGE} 60%, ${YELLOW})`,
								WebkitBackgroundClip: 'text',
								backgroundClip: 'text',
								color: 'transparent',
							}}
						>
							2027
						</div>
						<div style={{marginTop: story ? 30 : 16}}>{divider}</div>
						<div style={{marginTop: story ? 34 : 24, fontFamily: serifItalic, fontStyle: 'italic', fontSize: story ? 50 : 42, color: '#3A4150'}}>Nos vemos en Puerto Vallarta</div>
					</>
				)}

				{navidad ? <div style={{marginTop: story ? 50 : 30}}>{divider}</div> : null}

				<div style={{position: 'absolute', bottom: story ? 90 : 50, left: 70, right: 70, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
					{['ridmae.png', 'cuc.png', 'cualtos.png'].map((f) => (
						<Img key={f} src={staticFile(f)} style={{height: f === 'ridmae.png' ? 56 : 64}} />
					))}
				</div>
			</div>
		</AbsoluteFill>
	);
};
