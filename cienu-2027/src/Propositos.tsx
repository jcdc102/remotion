import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadMono} from '@remotion/google-fonts/IBMPlexMono';
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const {fontFamily: sans} = loadMontserrat('normal', {weights: ['500', '700', '800'], subsets: ['latin']});
const {fontFamily: mono} = loadMono('normal', {weights: ['500', '700'], subsets: ['latin']});

const RED = '#D21F2A';
const GREEN = '#0E7C5A';
const ORANGE = '#EE7D1F';
const YELLOW = '#F5B400';
const INK = '#1E2430';
const BG = '#F4F5F6';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

// "Ideas de propósito": the 8-image carousel as a vertical video (1080×1920, 41 s).
// 120 BPM: every scene is 120 frames (2 bars) and starts on a bar line.
const INTRO = 120;
const SCENE = 120;

type Scene = {pre: string; hi: string; color: string; sub: string | null; badge: string | null};
const SCENES: Scene[] = [
	{pre: '¿Y si la terminas', hi: 'antes del vuelo?', color: RED, sub: 'La presentación. No en el avión. Ni en el hotel. Ni en la fila.', badge: null},
	{pre: '¿Y si tu propósito es', hi: 'viajar más?', color: RED, sub: 'Con una ponencia en la maleta. A Puerto Vallarta, por ejemplo.', badge: null},
	{pre: '¿Y si una de las doce uvas es', hi: 'por tu ponencia?', color: GREEN, sub: null, badge: null},
	{pre: '¿Y si sacas tu investigación', hi: 'del cajón?', color: GREEN, sub: 'Ahí adentro nadie le aplaude.', badge: null},
	{pre: '¿Y si conoces', hi: 'gente nueva?', color: RED, sub: 'De la que también se emociona cuando alguien dice «metodología».', badge: null},
	{pre: '¿Y si te llevas mejor', hi: 'con la IA?', color: RED, sub: 'Cuatro días para hablar de ella cara a cara.', badge: null},
	{pre: '¿Y si ves más', hi: 'atardeceres?', color: ORANGE, sub: 'De día, ponencias. De tarde, esto.', badge: null},
	{pre: '¿Y si este año sí', hi: 'te inscribes?', color: ORANGE, sub: 'Los propósitos con fecha sí se cumplen:', badge: '9 al 12 de junio'},
];
const OUTRO = INTRO + SCENES.length * SCENE;

export const Propositos: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const sp = (from: number, damping = 13) => spring({frame: frame - from, fps, config: {damping, mass: 0.7}});
	const p = (from: number, len = 16) => interpolate(frame, [from, from + len], [0, 1], {...clamp, easing: ease});

	const idx = Math.floor((frame - INTRO) / SCENE);
	const inScene = frame >= INTRO && frame < OUTRO;
	const s0 = INTRO + idx * SCENE;
	const f = frame - s0;
	const sc = inScene ? SCENES[idx] : null;

	const bars = (
		<>
			{[RED, GREEN, ORANGE, YELLOW].map((c, i) => (
				<div key={c} style={{position: 'absolute', top: 0, left: i * 270, width: 270, height: 14, background: c}} />
			))}
			{[RED, GREEN, ORANGE, YELLOW].map((c, i) => (
				<div key={'b' + c} style={{position: 'absolute', bottom: 0, left: i * 270, width: 270, height: 14, background: c}} />
			))}
		</>
	);

	const logos = (op: number, bottom: number) => (
		<div style={{position: 'absolute', bottom, left: 90, right: 90, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: op}}>
			<Img src={staticFile('ridmae.png')} style={{height: 50}} />
			<Img src={staticFile('cuc.png')} style={{height: 58}} />
			<Img src={staticFile('cualtos.png')} style={{height: 58}} />
		</div>
	);

	// Words rise one by one; the highlighted part takes the scene color
	const headline = (s: Scene, start: number, size: number, color = INK) => {
		const pre = s.pre.split(' ');
		const hi = s.hi.split(' ');
		const word = (w: string, i: number, isHi: boolean) => {
			const k = spring({frame: f - start - i * 2.5, fps, config: {damping: 14, mass: 0.6}});
			return (
				<span key={i} style={{display: 'inline-block', color: isHi ? s.color : color, opacity: k, transform: `translateY(${(1 - k) * 50}px)`}}>
					{w}
				</span>
			);
		};
		return (
			<div style={{fontWeight: 800, fontSize: size, lineHeight: 1.04, letterSpacing: -2, display: 'flex', flexWrap: 'wrap', columnGap: size * 0.26}}>
				{pre.map((w, i) => word(w, i, false))}
				{/* the highlighted phrase never splits across lines */}
				<span style={{display: 'inline-flex', columnGap: size * 0.26, whiteSpace: 'nowrap'}}>{hi.map((w, i) => word(w, pre.length + i, true))}</span>
			</div>
		);
	};

	let content: React.ReactNode = null;

	if (frame < INTRO) {
		// Intro: hook question + "8 ideas"
		const logoS = sp(2);
		const lines = ['¿Ya tienes tus', 'propósitos', 'para 2027?'];
		content = (
			<AbsoluteFill style={{background: BG}}>
				{bars}
				<div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
					<Img src={staticFile('logo.png')} style={{width: 420, transform: `scale(${logoS})`}} />
				</div>
				<div style={{position: 'absolute', top: 560, left: 80, right: 80, fontWeight: 800, fontSize: 124, lineHeight: 1.02, letterSpacing: -3, color: INK}}>
					{lines.map((l, i) => {
						const k = sp(14 + i * 9, 14);
						return (
							<div key={l} style={{opacity: k, transform: `translateY(${(1 - k) * 60}px)`, color: i === 1 ? RED : INK}}>
								{l}
							</div>
						);
					})}
				</div>
				<div style={{position: 'absolute', top: 1020, left: 80, display: 'flex', alignItems: 'center', gap: 24, opacity: p(50), transform: `translateX(${(1 - p(50)) * -40}px)`}}>
					<div style={{background: INK, color: '#fff', fontFamily: mono, fontWeight: 700, fontSize: 40, letterSpacing: 3, padding: '18px 34px', borderRadius: 60, display: 'flex', alignItems: 'center', gap: 18}}>
						<span style={{width: 16, height: 16, borderRadius: 8, background: YELLOW, display: 'inline-block'}} />
						AQUÍ VAN 8 IDEAS
					</div>
				</div>
				{/* Eight colored dots that count the ideas */}
				<div style={{position: 'absolute', top: 1180, left: 80, display: 'flex', gap: 26}}>
					{Array.from({length: 8}, (_, i) => {
						const k = sp(62 + i * 3, 9);
						return <div key={i} style={{width: 70, height: 70, borderRadius: 35, background: [RED, GREEN, ORANGE, YELLOW][i % 4], transform: `scale(${k})`, color: '#fff', fontWeight: 800, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>;
					})}
				</div>
				{logos(p(70), 110)}
			</AbsoluteFill>
		);
	} else if (sc) {
		const photoIn = p(s0, 18);
		const kb = 1.12 - 0.1 * interpolate(f, [0, SCENE], [0, 1], clamp);
		const subP = p(s0 + 26, 18);
		const badgeS = sp(s0 + 46, 9);
		content = (
			<AbsoluteFill style={{background: BG}}>
				{bars}
				{/* Header */}
				<Img src={staticFile('logo.png')} style={{position: 'absolute', top: 70, left: 70, width: 300}} />
				<div style={{position: 'absolute', top: 92, right: 70, background: INK, color: '#fff', fontFamily: mono, fontWeight: 700, fontSize: 28, letterSpacing: 2, padding: '16px 28px', borderRadius: 50, display: 'flex', alignItems: 'center', gap: 14}}>
					<span style={{width: 12, height: 12, borderRadius: 6, background: YELLOW, display: 'inline-block'}} />
					IDEAS DE PROPÓSITO
					<span style={{color: YELLOW}}>{String(idx + 1).padStart(2, '0')}/08</span>
				</div>
				{/* Progress */}
				<div style={{position: 'absolute', top: 228, left: 70, right: 70, display: 'flex', gap: 10}}>
					{SCENES.map((_, i) => (
						<div key={i} style={{flex: 1, height: 8, borderRadius: 4, background: '#DADDE2', overflow: 'hidden'}}>
							<div style={{height: '100%', width: `${i < idx ? 100 : i === idx ? (f / SCENE) * 100 : 0}%`, background: SCENES[i].color}} />
						</div>
					))}
				</div>

				<div style={{position: 'absolute', top: 290, left: 70, right: 70}}>
					{headline(sc, 4, sc.pre.length + sc.hi.length > 34 ? 104 : 118)}
					{sc.sub ? (
						<div style={{marginTop: 26, fontSize: 46, fontWeight: 500, lineHeight: 1.3, color: INK, opacity: subP, transform: `translateY(${(1 - subP) * 20}px)`}}>{sc.sub}</div>
					) : null}
					{sc.badge ? (
						<div style={{marginTop: 28, display: 'inline-block', background: RED, color: '#fff', fontWeight: 800, fontSize: 64, padding: '14px 36px', transform: `rotate(-2deg) scale(${badgeS})`, boxShadow: '0 12px 30px rgba(0,0,0,0.18)'}}>{sc.badge}</div>
					) : null}
				</div>

				{/* Photo */}
				<div style={{position: 'absolute', top: 900, left: 0, width: 1080, height: 700, overflow: 'hidden', clipPath: `inset(0 0 0 ${(1 - photoIn) * 100}%)`}}>
					<Img src={staticFile(`propositos/${idx + 1}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb})`}} />
				</div>

				{/* CTA over the photo edge */}
				<div style={{position: 'absolute', top: 1560, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
					<div style={{background: GREEN, color: '#fff', fontWeight: 700, fontSize: 40, padding: '20px 44px', borderRadius: 60, boxShadow: '0 10px 26px rgba(0,0,0,0.22)'}}>Envía tu resumen hasta el 16 de enero</div>
				</div>
				<div style={{position: 'absolute', top: 1680, left: 0, right: 0, textAlign: 'center', fontFamily: mono, fontWeight: 500, fontSize: 36, color: INK}}>cienu-cualtos.udg.mx</div>
				{logos(1, 90)}
			</AbsoluteFill>
		);
	} else {
		// Outro
		const o = frame - OUTRO;
		const q = (from: number, len = 16) => interpolate(o, [from, from + len], [0, 1], {...clamp, easing: ease});
		const k = (from: number, d = 12) => spring({frame: o - from, fps, config: {damping: d, mass: 0.7}});
		content = (
			<AbsoluteFill style={{background: BG}}>
				{bars}
				<div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
					<Img src={staticFile('logo.png')} style={{width: 440, transform: `scale(${k(0)})`}} />
				</div>
				<div style={{position: 'absolute', top: 560, left: 80, right: 80, fontWeight: 800, fontSize: 104, lineHeight: 1.05, letterSpacing: -2, color: INK}}>
					<div style={{opacity: k(8), transform: `translateY(${(1 - k(8)) * 50}px)`}}>Tu propósito</div>
					<div style={{opacity: k(14), transform: `translateY(${(1 - k(14)) * 50}px)`}}>empieza con</div>
					<div style={{opacity: k(20), transform: `translateY(${(1 - k(20)) * 50}px)`, color: GREEN}}>un resumen.</div>
				</div>
				<div style={{position: 'absolute', top: 960, left: 80, display: 'inline-block', background: RED, color: '#fff', fontWeight: 800, fontSize: 60, padding: '16px 36px', transform: `rotate(-2deg) scale(${k(34, 9)})`}}>Hasta el 16 de enero</div>
				<div style={{position: 'absolute', top: 1110, left: 80, background: '#fff', border: `3px solid ${INK}`, color: INK, fontFamily: mono, fontWeight: 700, fontSize: 44, padding: '18px 34px', borderRadius: 60, opacity: q(46)}}>cienu-cualtos.udg.mx</div>
				<div style={{position: 'absolute', top: 1270, left: 80, right: 80, fontSize: 42, lineHeight: 1.35, color: INK, opacity: q(58)}}>
					<b>9 al 12 de junio de 2027</b>
					<br />
					CUCosta, Puerto Vallarta
					<br />
					Presencial y virtual
				</div>
				{logos(q(66), 110)}
			</AbsoluteFill>
		);
	}

	// Colored wipe on every scene change (scene color sweeps right to left)
	const cuts = [...SCENES.map((_, i) => INTRO + i * SCENE), OUTRO];
	const wipes = cuts.map((c, i) => {
		const t = frame - c;
		if (t < -8 || t > 8) return null;
		const x = interpolate(t, [-8, 8], [1080, -1080], {...clamp, easing: Easing.inOut(Easing.cubic)});
		const col = i < SCENES.length ? SCENES[i].color : GREEN;
		return (
			<div key={c} style={{position: 'absolute', top: 0, bottom: 0, left: x, width: 1080, background: col, display: 'flex'}}>
				<div style={{width: 60, background: YELLOW}} />
			</div>
		);
	});

	return (
		<AbsoluteFill style={{fontFamily: sans, opacity: interpolate(frame, [durationInFrames - 12, durationInFrames - 1], [1, 0], clamp)}}>
			<Audio src={staticFile('propositos/music.wav')} volume={0.75} />
			<Sequence from={INTRO - 40} layout="none">
				<Audio src={staticFile('sfx/riser.wav')} volume={0.35} />
			</Sequence>
			{cuts.map((c) => (
				<Sequence key={c} from={c - 6} layout="none">
					<Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
				</Sequence>
			))}
			<Sequence from={INTRO + 7 * SCENE + 46} layout="none">
				<Audio src={staticFile('sfx/pop.wav')} volume={0.35} />
			</Sequence>
			<Sequence from={OUTRO + 34} layout="none">
				<Audio src={staticFile('sfx/ding.wav')} volume={0.25} />
			</Sequence>
			{content}
			{wipes}
		</AbsoluteFill>
	);
};
