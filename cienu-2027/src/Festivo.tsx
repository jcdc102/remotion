import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadMono} from '@remotion/google-fonts/IBMPlexMono';
import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useVideoConfig} from 'remotion';

const {fontFamily: sans} = loadMontserrat('normal', {weights: ['500', '700', '800'], subsets: ['latin']});
const {fontFamily: mono} = loadMono('normal', {weights: ['500', '700'], subsets: ['latin']});

const RED = '#D21F2A';
const RED_DARK = '#A8141E';
const GREEN = '#0E7C5A';
const ORANGE = '#EE7D1F';
const YELLOW = '#F5B400';
const INK = '#1E2430';

// Imágenes de temporada (Navidad y Año Nuevo) con el estilo de fondo rojo del aviso.
// Publicación 1080×1350 e historia 1080×1920.
export const Festivo: React.FC<{tipo: 'navidad' | 'anio'}> = ({tipo}) => {
	const {height} = useVideoConfig();
	const story = height > 1500;
	const pad = story ? 90 : 80;
	const footerH = story ? 250 : 190;
	const navidad = tipo === 'navidad';

	// Árbol hecho con la "constelación" de puntos de la marca
	const rows = [1, 2, 3, 4, 5, 6];
	const treeW = story ? 640 : 520;
	const treeH = story ? 680 : 520;
	const pts: [number, number][] = [];
	rows.forEach((n, r) => {
		const y = 70 + (r / (rows.length - 1)) * (treeH - 150);
		const half = ((r + 1) / rows.length) * (treeW / 2 - 30);
		for (let i = 0; i < n; i++) {
			pts.push([treeW / 2 - half + (n === 1 ? half : (i / (n - 1)) * half * 2), y]);
		}
	});
	const dotColors = [YELLOW, '#fff', ORANGE, GREEN];
	const tree = (
		<svg width={treeW} height={treeH} viewBox={`0 0 ${treeW} ${treeH}`}>
			{/* líneas entre filas vecinas */}
			{pts.map(([x, y], i) =>
				pts
					.filter(([x2, y2]) => y2 > y && y2 - y < treeH / rows.length + 10 && Math.abs(x2 - x) < treeW / 4)
					.map(([x2, y2], k) => <line key={`${i}-${k}`} x1={x} y1={y} x2={x2} y2={y2} stroke="#fff" strokeOpacity={0.45} strokeWidth={3} />),
			)}
			{pts.map(([x, y], i) => (
				<circle key={i} cx={x} cy={y} r={i === 0 ? 0 : 13 + random(`r${i}`) * 7} fill={dotColors[i % dotColors.length]} />
			))}
			{/* tronco y estrella */}
			<rect x={treeW / 2 - 22} y={treeH - 70} width={44} height={50} rx={8} fill={YELLOW} opacity={0.9} />
			<path
				transform={`translate(${treeW / 2} 70) scale(2.6)`}
				d="M0 -16 4.7 -5.2 16 -4.9 7.1 2.3 10.2 13.4 0 6.9 -10.2 13.4 -7.1 2.3 -16 -4.9 -4.7 -5.2Z"
				fill={YELLOW}
				stroke="#fff"
				strokeWidth={1}
			/>
		</svg>
	);

	// Confeti para Año Nuevo y copos/destellos para Navidad
	const sparkles = Array.from({length: story ? 46 : 36}, (_, i) => {
		const x = random(`x${i}`) * 1080;
		const y = random(`y${i}`) * (height - footerH);
		const c = [YELLOW, '#fff', ORANGE, GREEN][i % 4];
		const s = 8 + random(`s${i}`) * 14;
		const rot = random(`t${i}`) * 180;
		return navidad ? (
			<circle key={i} cx={x} cy={y} r={s / 3} fill="#fff" opacity={0.25 + random(`o${i}`) * 0.35} />
		) : (
			<rect key={i} x={x} y={y} width={s} height={s * 0.45} rx={2} fill={c} opacity={0.85} transform={`rotate(${rot} ${x} ${y})`} />
		);
	});

	return (
		<AbsoluteFill style={{background: RED, fontFamily: sans, color: '#fff', overflow: 'hidden'}}>
			<AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(135deg, transparent 0 46px, rgba(0,0,0,0.05) 46px 92px)'}} />
			<svg width={1080} height={height} style={{position: 'absolute', inset: 0}}>
				{sparkles}
			</svg>
			<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 22, display: 'flex', flexDirection: 'column'}}>
				{[YELLOW, GREEN, ORANGE, YELLOW].map((c, i) => (
					<div key={i} style={{flex: 1, background: c}} />
				))}
			</div>

			<div style={{position: 'absolute', left: pad, right: pad, top: story ? 140 : 70, display: 'flex', flexDirection: 'column'}}>
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
					<div style={{background: '#fff', borderRadius: 24, padding: '16px 24px'}}>
						<Img src={staticFile('logo.png')} style={{width: 250, display: 'block'}} />
					</div>
					{!navidad ? (
						<div style={{background: YELLOW, color: INK, borderRadius: 999, padding: '14px 30px', fontFamily: mono, fontWeight: 700, fontSize: 30, letterSpacing: 5, transform: 'rotate(3deg)', boxShadow: '0 8px 0 rgba(0,0,0,0.18)'}}>
							¡HOLA, 2027!
						</div>
					) : null}
				</div>

				{navidad ? (
					<>
						<div style={{display: 'flex', justifyContent: 'center', marginTop: story ? 70 : 20}}>{tree}</div>
						<div style={{marginTop: story ? 30 : 0, textAlign: 'center', fontWeight: 800, fontSize: story ? 116 : 112, lineHeight: 1, letterSpacing: -4, whiteSpace: 'nowrap'}}>¡Feliz Navidad!</div>
						<div style={{marginTop: story ? 40 : 28, textAlign: 'center', fontWeight: 700, fontSize: story ? 46 : 38, lineHeight: 1.3, color: YELLOW}}>
							Gracias por enseñar, acompañar
							<br />y seguir aprendiendo.
						</div>
						<div style={{marginTop: story ? 40 : 26, textAlign: 'center', fontWeight: 500, fontSize: story ? 36 : 30, lineHeight: 1.4, opacity: 0.95}}>
							Que estas fiestas sean de descanso,
							<br />
							familia y nuevas ideas.
						</div>
						<div style={{marginTop: story ? 60 : 30, textAlign: 'center', fontFamily: mono, fontWeight: 700, fontSize: story ? 28 : 24, letterSpacing: 3, opacity: 0.9}}>
							CON CARIÑO, EL EQUIPO DEL CIENU 2027
						</div>
					</>
				) : (
					<>
						<div style={{marginTop: story ? 170 : 70, fontWeight: 800, fontSize: story ? 64 : 56, letterSpacing: -1.5, color: YELLOW}}>¡Feliz Año Nuevo!</div>
						<div style={{fontWeight: 800, fontSize: story ? 330 : 290, lineHeight: 0.9, letterSpacing: -14, marginLeft: -10, textShadow: `0 14px 0 ${RED_DARK}`}}>2027</div>
						<div style={{marginTop: story ? 30 : 18, fontWeight: 800, fontSize: story ? 66 : 58, lineHeight: 1.05, letterSpacing: -2}}>Este es el año del CIENU.</div>
						<div
							style={{
								marginTop: story ? 80 : 50,
								background: '#fff',
								color: INK,
								borderRadius: 28,
								padding: story ? '40px 46px' : '30px 38px',
								boxShadow: `0 14px 0 ${RED_DARK}`,
							}}
						>
							<div style={{fontWeight: 500, fontSize: story ? 38 : 32, lineHeight: 1.35}}>
								Envía tu resumen hasta el <b style={{fontWeight: 800, color: RED}}>16 de enero</b>
							</div>
							<div style={{marginTop: 10, fontFamily: mono, fontWeight: 700, fontSize: story ? 34 : 29, color: GREEN}}>cienu.cuc.udg.mx/convocatoria</div>
						</div>
						<div style={{marginTop: story ? 70 : 40, fontFamily: mono, fontWeight: 700, fontSize: story ? 34 : 28, letterSpacing: 2, lineHeight: 1.5}}>9 AL 12 DE JUNIO DE 2027<br />PUERTO VALLARTA Y EN LÍNEA</div>
					</>
				)}
			</div>

			<div style={{position: 'absolute', left: 22, right: 0, bottom: 0, height: footerH - 40, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${pad}px ${story ? 30 : 0}px`, boxSizing: 'border-box'}}>
				{['ridmae.png', 'cuc.png', 'cualtos.png'].map((f) => (
					<Img key={f} src={staticFile(f)} style={{height: f === 'ridmae.png' ? 66 : 76}} />
				))}
			</div>
		</AbsoluteFill>
	);
};
