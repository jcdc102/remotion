import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadMono} from '@remotion/google-fonts/IBMPlexMono';
import React from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';

const {fontFamily: sans} = loadMontserrat('normal', {weights: ['500', '700', '800'], subsets: ['latin']});
const {fontFamily: mono} = loadMono('normal', {weights: ['500', '700'], subsets: ['latin']});

const RED = '#D21F2A';
const RED_DARK = '#A8141E';
const GREEN = '#0E7C5A';
const ORANGE = '#EE7D1F';
const YELLOW = '#F5B400';
const INK = '#1E2430';

// Aviso estático: mantenimiento del gestor, 19 al 21 de diciembre de 2026.
// Fondo rojo de la marca para diferenciarlo del estilo blanco habitual.
// Sirve para publicación (1080×1350) y para historia (1080×1920).
export const Aviso: React.FC = () => {
	const {height} = useVideoConfig();
	const story = height > 1500;
	const pad = story ? 90 : 80;
	const footerH = story ? 250 : 190;

	return (
		<AbsoluteFill style={{background: RED, fontFamily: sans, color: '#fff', overflow: 'hidden'}}>
			{/* Fondo: rayas diagonales suaves y triángulo de aviso gigante */}
			<AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(135deg, transparent 0 46px, rgba(0,0,0,0.05) 46px 92px)'}} />
			<svg width={760} height={760} viewBox="0 0 24 24" style={{position: 'absolute', right: -230, top: story ? 300 : 140, opacity: 0.12}} fill="none">
				<path d="M12 3 2 20h20L12 3Z" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
				<path d="M12 10v4.5M12 17.2v.3" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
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
					<div style={{display: 'flex', alignItems: 'center', gap: 12, background: YELLOW, color: INK, borderRadius: 999, padding: '14px 30px', fontFamily: mono, fontWeight: 700, fontSize: 30, letterSpacing: 5, transform: 'rotate(3deg)', boxShadow: '0 8px 0 rgba(0,0,0,0.18)'}}>
						<svg width="32" height="32" viewBox="0 0 24 24" fill="none">
							<path d="M12 3 2 20h20L12 3Z" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
							<path d="M12 10v4.5M12 17.2v.3" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
						</svg>
						AVISO
					</div>
				</div>

				<div style={{marginTop: story ? 110 : 80, fontWeight: 800, fontSize: story ? 100 : 90, lineHeight: 1.02, letterSpacing: -3}}>
					El gestor podría presentar fallas
				</div>
				<div style={{marginTop: story ? 26 : 18, fontWeight: 800, fontSize: story ? 64 : 56, lineHeight: 1.1, letterSpacing: -1.5, color: YELLOW}}>
					Del 19 al 21 de diciembre
				</div>

				<div
					style={{
						marginTop: story ? 60 : 52,
						background: '#fff',
						color: INK,
						borderRadius: 28,
						padding: story ? '44px 46px' : '32px 38px',
						fontWeight: 500,
						fontSize: story ? 40 : 33,
						lineHeight: 1.42,
						boxShadow: `0 14px 0 ${RED_DARK}`,
					}}
				>
					Por mantenimiento de los sistemas de la UdeG, el gestor del congreso puede tener <b style={{fontWeight: 700}}>intermitencias</b>.
					<div style={{marginTop: story ? 22 : 14, fontWeight: 800, color: GREEN}}>Te recomendamos enviar tu resumen antes del sábado o a partir del <span style={{whiteSpace: 'nowrap'}}>martes 22.</span></div>
					<div style={{marginTop: story ? 22 : 14}}>
						Te pedimos <b style={{fontWeight: 800, color: RED}}>paciencia</b> si se presenta algún problema.
					</div>
				</div>

				<div style={{marginTop: story ? 56 : 50, fontWeight: 700, fontSize: story ? 40 : 34}}>
					El cierre no cambia: <span style={{color: YELLOW, fontWeight: 800}}>16 de enero de 2027</span>
				</div>
				{story ? <div style={{marginTop: 26, fontFamily: mono, fontWeight: 700, fontSize: 34, opacity: 0.9}}>cienu-cualtos.udg.mx</div> : null}
			</div>

			{/* Banda blanca con logos */}
			<div style={{position: 'absolute', left: 22, right: 0, bottom: 0, height: footerH - 40, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${pad}px ${story ? 30 : 0}px`, boxSizing: 'border-box'}}>
				{['ridmae.png', 'cuc.png', 'cualtos.png'].map((f) => (
					<Img key={f} src={staticFile(f)} style={{height: f === 'ridmae.png' ? 66 : 76}} />
				))}
			</div>
		</AbsoluteFill>
	);
};
