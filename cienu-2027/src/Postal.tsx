import {loadFont as loadScript} from '@remotion/google-fonts/GreatVibes';
import {loadFont as loadSerif} from '@remotion/google-fonts/PlayfairDisplay';
import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useVideoConfig} from 'remotion';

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

// Postal tradicional y cálida, con poco texto y el logo del CIENU grande al centro.
// Navidad: corona alrededor del logo y guirnalda de foquitos. Año Nuevo: resplandor dorado.
// Publicación 1080×1350 e historia 1080×1920.
export const Postal: React.FC<{tipo: 'navidad' | 'anio'}> = ({tipo}) => {
	const {width, height} = useVideoConfig();
	const story = height > 1500;
	const navidad = tipo === 'navidad';
	const m = 44; // margen del marco
	const R = 300; // radio de la corona / resplandor
	const box = R * 2 + 140;
	const k = story ? 1.1 : 0.76; // escala de la corona / resplandor

	// Luces cálidas desenfocadas de fondo
	const bokeh = Array.from({length: 26}, (_, i) => {
		const x = random(`bx${i}`) * width;
		const y = random(`by${i}`) * height;
		const r = 18 + random(`br${i}`) * 46;
		return <circle key={i} cx={x} cy={y} r={r} fill={[YELLOW, ORANGE, '#FFD27A'][i % 3]} opacity={0.1 + random(`bo${i}`) * 0.12} />;
	});

	// Guirnalda de foquitos de colores que cuelga arriba
	const sag = (x: number) => (story ? 150 : 70) + Math.sin((x / width) * Math.PI) * (story ? 70 : 40);
	const bulbs = Array.from({length: 11}, (_, i) => {
		const x = 70 + (i / 10) * (width - 140);
		const y = sag(x);
		const c = [RED, YELLOW, GREEN, ORANGE][i % 4];
		return (
			<g key={i} transform={`translate(${x} ${y}) rotate(${(i - 5) * 3})`}>
				<circle cy={34} r={34} fill={c} opacity={0.28} filter="url(#glow)" />
				<rect x={-7} y={0} width={14} height={12} rx={3} fill="#6B5A3A" />
				<path d="M0 10 C14 10 16 30 13 40 C10 50 4 56 0 56 C-4 56 -10 50 -13 40 C-16 30 -14 10 0 10Z" fill={c} />
				<ellipse cx={-5} cy={28} rx={3.5} ry={8} fill="#fff" opacity={0.5} />
			</g>
		);
	});
	const cable = `M0 ${sag(0) - 30} ` + Array.from({length: 41}, (_, i) => `L${(i / 40) * width} ${sag((i / 40) * width)}`).join(' ');

	// Corona tradicional: follaje en capas, frutos, piñas doradas y moño
	const leaves = Array.from({length: 72}, (_, i) => {
		const a = (i / 72) * Math.PI * 2;
		const layer = i % 3;
		const r = R + (layer - 1) * 22 + (random(`l${i}`) - 0.5) * 12;
		const x = Math.cos(a) * r;
		const y = Math.sin(a) * r;
		const rot = (a * 180) / Math.PI + 90 + (i % 2 ? 40 : -40);
		return <ellipse key={i} cx={x} cy={y} rx={15} ry={38} fill={layer === 1 ? GREEN : GREEN_DARK} transform={`rotate(${rot} ${x} ${y})`} />;
	});
	const berries = Array.from({length: 9}, (_, i) => {
		const a = (i / 9) * Math.PI * 2 - Math.PI / 2 + 0.35;
		return (
			<g key={i} transform={`translate(${Math.cos(a) * (R + 8)} ${Math.sin(a) * (R + 8)})`}>
				<circle cx={-10} cy={-6} r={11} fill={RED} />
				<circle cx={9} cy={-8} r={11} fill={RED} />
				<circle cx={0} cy={9} r={11} fill={RED_DARK} />
				<circle cx={-13} cy={-9} r={3} fill="#fff" opacity={0.6} />
			</g>
		);
	});
	const cones = Array.from({length: 6}, (_, i) => {
		const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
		return <ellipse key={i} cx={Math.cos(a) * (R - 10)} cy={Math.sin(a) * (R - 10)} rx={13} ry={20} fill={GOLD} transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * (R - 10)} ${Math.sin(a) * (R - 10)})`} />;
	});

	const wreath = (
		<svg width={box} height={box} viewBox={`${-box / 2} ${-box / 2} ${box} ${box}`} style={{position: 'absolute', inset: 0}}>
			<circle r={R - 50} fill="#fff" opacity={0.7} />
			{leaves}
			{cones}
			{berries}
			<g transform={`translate(0 ${R + 10})`}>
				<path d="M0 0 C-70 -55 -115 15 -85 42 C-58 62 -22 22 0 0Z" fill={RED} />
				<path d="M0 0 C70 -55 115 15 85 42 C58 62 22 22 0 0Z" fill={RED} />
				<path d="M-8 6 L-42 100 L-18 88 L-6 110Z M8 6 L42 100 L18 88 L6 110Z" fill={RED_DARK} />
				<circle r={18} fill={RED_DARK} />
			</g>
		</svg>
	);

	// Resplandor dorado para Año Nuevo
	const rays = (
		<svg width={box} height={box} viewBox={`${-box / 2} ${-box / 2} ${box} ${box}`} style={{position: 'absolute', inset: 0}}>
			<circle r={R - 20} fill="#fff" opacity={0.75} />
			{Array.from({length: 36}, (_, i) => {
				const a = (i / 36) * Math.PI * 2;
				const r1 = R - 6;
				const r2 = R + (i % 2 ? 30 : 60);
				return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} stroke={[GOLD, YELLOW, ORANGE][i % 3]} strokeWidth={4} strokeLinecap="round" />;
			})}
			<circle r={R - 14} fill="none" stroke={GOLD} strokeWidth={3} />
			<circle r={R - 26} fill="none" stroke={GOLD} strokeWidth={1.5} opacity={0.6} />
			{Array.from({length: 12}, (_, i) => {
				const a = (i / 12) * Math.PI * 2 + 0.13;
				return <circle key={i} cx={Math.cos(a) * (R + 95)} cy={Math.sin(a) * (R + 95)} r={7} fill={[RED, GREEN, ORANGE, YELLOW][i % 4]} />;
			})}
		</svg>
	);

	const divider = (
		<div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22}}>
			<div style={{width: 110, height: 2, background: GOLD}} />
			<div style={{color: GOLD, fontSize: 28}}>✦</div>
			<div style={{width: 110, height: 2, background: GOLD}} />
		</div>
	);

	return (
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #FFF9EE 0%, #FBEFD9 60%, #F3DFBC 100%)', color: '#3A2E22', fontFamily: serif}}>
			<svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
				<defs>
					<filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
						<feGaussianBlur stdDeviation="12" />
					</filter>
					<filter id="soft">
						<feGaussianBlur stdDeviation="6" />
					</filter>
				</defs>
				<g filter="url(#soft)">{bokeh}</g>
				{navidad ? (
					<>
						<path d={cable} stroke="#5A4A30" strokeWidth={3} fill="none" />
						{bulbs}
					</>
				) : null}
			</svg>

			{/* Marco dorado doble */}
			<div style={{position: 'absolute', inset: m, border: `3px solid ${GOLD}`}} />
			<div style={{position: 'absolute', inset: m + 14, border: `1.5px solid ${GOLD}`, opacity: 0.6}} />

			<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingBottom: story ? 120 : 70, paddingTop: navidad ? (story ? 120 : 110) : 0}}>
				{navidad ? null : (
					<div style={{fontFamily: script, fontSize: story ? 120 : 104, lineHeight: 1.1, color: GREEN, whiteSpace: 'nowrap', marginBottom: story ? 30 : 0}}>Feliz Año Nuevo</div>
				)}

				<div style={{position: 'relative', width: box, height: box, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k})`, margin: `${(-box * (1 - k)) / 2}px 0`}}>
					{navidad ? wreath : rays}
					<Img src={staticFile('logo.png')} style={{position: 'relative', width: 470}} />
				</div>

				{navidad ? (
					<>
						<div style={{marginTop: story ? 40 : 10, fontFamily: script, fontSize: story ? 150 : 128, lineHeight: 1.05, color: RED, whiteSpace: 'nowrap'}}>Feliz Navidad</div>
						<div style={{marginTop: story ? 26 : 14, fontFamily: serifItalic, fontStyle: 'italic', fontSize: story ? 44 : 38, textAlign: 'center', lineHeight: 1.35}}>
							Hoy la única tarea es disfrutar.
							<br />Gracias por ser parte de esta comunidad.
						</div>
					</>
				) : (
					<>
						<div
							style={{
								marginTop: story ? 10 : -10,
								fontWeight: 700,
								fontSize: story ? 210 : 170,
								lineHeight: 1,
								letterSpacing: -4,
								background: `linear-gradient(90deg, ${RED}, ${ORANGE} 60%, ${YELLOW})`,
								WebkitBackgroundClip: 'text',
								backgroundClip: 'text',
								color: 'transparent',
							}}
						>
							2027
						</div>
						<div style={{marginTop: story ? 24 : 10, fontFamily: serifItalic, fontStyle: 'italic', fontSize: story ? 44 : 38, textAlign: 'center', lineHeight: 1.35}}>
							Gracias por caminar con nosotros.
						</div>
					</>
				)}
				<div style={{marginTop: story ? 34 : 20}}>{divider}</div>
			</div>

			<div style={{position: 'absolute', bottom: story ? 110 : 76, left: 120, right: 120, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
				{['ridmae.png', 'cuc.png', 'cualtos.png'].map((f) => (
					<Img key={f} src={staticFile(f)} style={{height: f === 'ridmae.png' ? 50 : 58}} />
				))}
			</div>
		</AbsoluteFill>
	);
};
