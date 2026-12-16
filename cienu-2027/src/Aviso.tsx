import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadMono} from '@remotion/google-fonts/IBMPlexMono';
import React from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';

const {fontFamily: sans} = loadMontserrat('normal', {weights: ['500', '700', '800'], subsets: ['latin']});
const {fontFamily: mono} = loadMono('normal', {weights: ['500', '700'], subsets: ['latin']});

const RED = '#D21F2A';
const GREEN = '#0E7C5A';
const ORANGE = '#EE7D1F';
const YELLOW = '#F5B400';
const INK = '#1E2430';

// Aviso estático: mantenimiento del gestor, 19 al 21 de diciembre de 2026.
// Sirve para publicación (1080×1350) y para historia (1080×1920).
export const Aviso: React.FC = () => {
	const {height} = useVideoConfig();
	const story = height > 1500;
	const bar = (
		<div style={{display: 'flex', height: 16}}>
			{[RED, GREEN, ORANGE, YELLOW].map((c) => (
				<div key={c} style={{flex: 1, background: c}} />
			))}
		</div>
	);
	const day = (dow: string, num: string) => (
		<div style={{flex: 1, background: '#FFF4D6', borderRadius: 24, padding: '22px 0', textAlign: 'center'}}>
			<div style={{fontFamily: mono, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: '#8A6A00'}}>{dow}</div>
			<div style={{fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: INK}}>{num}</div>
			<div style={{fontFamily: mono, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: '#8A6A00'}}>DIC</div>
		</div>
	);

	return (
		<AbsoluteFill style={{background: '#fff', fontFamily: sans, color: INK}}>
			<div style={{position: 'absolute', top: 0, left: 0, right: 0}}>{bar}</div>
			<div style={{position: 'absolute', bottom: 0, left: 0, right: 0}}>{bar}</div>

			<div style={{position: 'absolute', inset: 0, padding: story ? '150px 90px 0' : '80px 80px 0', display: 'flex', flexDirection: 'column'}}>
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
					<Img src={staticFile('logo.png')} style={{width: 300}} />
					<div style={{marginTop: 26, display: 'flex', alignItems: 'center', gap: 12, background: YELLOW, color: INK, borderRadius: 999, padding: '12px 26px', fontFamily: mono, fontWeight: 700, fontSize: 28, letterSpacing: 4}}>
						<svg width="30" height="30" viewBox="0 0 24 24" fill="none">
							<path d="M12 3 2 20h20L12 3Z" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
							<path d="M12 10v4.5M12 17.2v.3" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
						</svg>
						AVISO
					</div>
				</div>

				<div style={{marginTop: story ? 110 : 56, fontWeight: 800, fontSize: story ? 96 : 84, lineHeight: 1.03, letterSpacing: -3}}>
					El gestor podría presentar <span style={{color: RED}}>fallas</span> este fin de semana
				</div>

				<div style={{marginTop: story ? 60 : 40, display: 'flex', gap: 22, alignItems: 'center'}}>
					{day('SÁB', '19')}
					<div style={{fontWeight: 800, fontSize: 60, color: YELLOW}}>→</div>
					{day('DOM', '20')}
					<div style={{fontWeight: 800, fontSize: 60, color: YELLOW}}>→</div>
					{day('LUN', '21')}
				</div>

				<div style={{marginTop: story ? 60 : 40, fontWeight: 500, fontSize: story ? 44 : 38, lineHeight: 1.4}}>
					Por mantenimiento de los sistemas de la UdeG, el gestor del congreso puede tener <b style={{fontWeight: 700}}>intermitencias</b>.{' '}
					<b style={{fontWeight: 800, color: GREEN}}>Te recomendamos enviar tu resumen antes del sábado</b> o a partir del martes 22.
				</div>

				<div style={{marginTop: story ? 60 : 36, display: 'flex', alignItems: 'center', gap: 18, borderLeft: `8px solid ${GREEN}`, paddingLeft: 26}}>
					<div style={{fontWeight: 700, fontSize: story ? 40 : 34, lineHeight: 1.35}}>
						El cierre no cambia: <span style={{color: RED}}>16 de enero de 2027</span>
					</div>
				</div>

				{story ? (
					<div style={{marginTop: 50, fontFamily: mono, fontWeight: 700, fontSize: 34, color: '#5B6575'}}>cienu-cualtos.udg.mx</div>
				) : null}
			</div>

			<div style={{position: 'absolute', left: story ? 90 : 80, right: story ? 90 : 80, bottom: story ? 110 : 60}}>
				<div style={{height: 2, background: '#E4E7EB', marginBottom: 30}} />
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
					{['ridmae.png', 'cuc.png', 'cualtos.png'].map((f) => (
						<Img key={f} src={staticFile(f)} style={{height: f === 'ridmae.png' ? 66 : 76}} />
					))}
				</div>
			</div>
		</AbsoluteFill>
	);
};
