import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadMono} from '@remotion/google-fonts/IBMPlexMono';
import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Easing,
	Img,
	interpolate,
	random,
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
const GOLD = '#B98900';
const INK = '#1E2430';
const GRAY = '#9AA3B0';
const CYAN = '#00B8C8';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const URL = 'cienu.cuc.udg.mx/convocatoria';

// 120 BPM: un tiempo = 15 frames. La música entra fuerte en el frame 120.
const T = {
	todavia: 68,
	strike: 90,
	porTi: 130,
	desliza: 142,
	act2: 150,
	items: [155, 234, 312],
	act3: 404,
	cienu: 458,
	solo: 519,
	envia: 582,
	pill: 600,
	badge: 642,
};

// Voz en off (public/ia/vo/NN.wav): [segundo de inicio, duración]
const voice: [number, number][] = [
	[0.4, 4.62], // Lo que la IA… todavía… no puede hacer por ti.
	[5.4, 2.21], // Conocer a tus estudiantes por su nombre.
	[8.0, 2.24], // Leer el silencio de un salón.
	[10.6, 2.42], // Inspirar a alguien a quedarse en la carrera.
	[13.6, 3.46], // Y presentar tu experiencia en el CIENU 2027.
	[17.3, 1.93], // Eso solo lo puedes hacer tú.
	[19.4, 2.57], // Envía tu resumen antes del 16 de enero.
];

// Efectos de sonido: [frame, archivo, volumen]
const sfx: [number, string, number][] = [
	[0, 'whoosh', 0.5],
	[8, 'pop', 0.5],
	[26, 'switch', 0.5],
	[30, 'mouse-click', 0.3],
	...Array.from({length: 9}, (_, i): [number, string, number] => [T.todavia + i * 2, 'mouse-click', 0.12]),
	[T.strike, 'whip', 0.5],
	[106, 'pop', 0.35],
	[T.porTi, 'impact', 0.7],
	[T.desliza, 'pop', 0.35],
	[T.act2 - 4, 'whoosh', 0.45],
	...T.items.flatMap((f): [number, string, number][] => [
		[f, 'whip', 0.4],
		[f + 26, 'shutter-modern', 0.45],
	]),
	[T.act3 - 14, 'riser', 0.45],
	[T.act3 - 2, 'whoosh', 0.55],
	[T.act3 + 6, 'pop', 0.45],
	[T.cienu, 'impact', 0.6],
	[T.solo, 'ding', 0.3],
	[T.pill, 'whoosh', 0.35],
	...Array.from({length: 10}, (_, i): [number, string, number] => [T.pill + 10 + i * 2, 'mouse-click', 0.12]),
	[T.badge, 'pop', 0.45],
	[T.badge + 12, 'ding', 0.35],
];

const PinIcon: React.FC<{size: number}> = ({size}) => (
	<svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" stroke={RED} strokeWidth="2" />
		<circle cx="12" cy="9" r="2.6" stroke={RED} strokeWidth="2" />
	</svg>
);

const ScreenIcon: React.FC<{size: number}> = ({size}) => (
	<svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<rect x="3" y="4" width="18" height="12" rx="2" stroke={GREEN} strokeWidth="2" />
		<path d="M9 20h6M12 16v4" stroke={GREEN} strokeWidth="2" strokeLinecap="round" />
	</svg>
);

export const IA: React.FC<{sinVoz?: boolean; sinMusica?: boolean}> = ({sinVoz = false, sinMusica = false}) => {
	const activeVoice = sinVoz ? [] : voice;
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const pop = (at: number, damping = 12) => spring({frame: frame - at, fps, config: {damping, mass: 0.7}});
	const fade = (at: number, len = 14) => interpolate(frame, [at, at + len], [0, 1], {...clamp, easing: ease});
	const shake = (at: number, amp: number, len = 12) => {
		if (frame < at || frame > at + len) return 0;
		return (random(`s${frame}`) - 0.5) * 2 * amp * (1 - (frame - at) / len);
	};

	// Golpe de cámara en los momentos fuertes
	const camX = shake(T.porTi, 16) + shake(T.cienu, 12);
	const camY = shake(T.porTi + 1, 12) + shake(T.cienu + 1, 9);
	const beat = frame >= 120 ? Math.exp(-((frame - 120) % 15) / 4) : 0;

	const barP = interpolate(frame, [0, 22], [0, 1], {...clamp, easing: ease});
	const bar = (
		<div style={{display: 'flex', height: 16, width: '100%'}}>
			{[RED, GREEN, ORANGE, YELLOW].map((c, i) => (
				<div key={c} style={{flex: 1, background: c, transform: `scaleX(${interpolate(barP, [i * 0.15, i * 0.15 + 0.55], [0, 1], clamp)})`, transformOrigin: 'left'}} />
			))}
		</div>
	);

	const logoS = pop(4, 13);
	const counter = frame < T.act2 ? '01' : frame < T.act3 ? '02' : '03';
	const counterFlip = Math.min(
		interpolate(frame, [T.act2 - 4, T.act2, T.act2 + 6], [1, 0, 1], clamp),
		interpolate(frame, [T.act3 - 4, T.act3, T.act3 + 6], [1, 0, 1], clamp),
	);

	// ---------- ACTO 1: "Lo que la IA (todavía) no puede hacer por ti" ----------
	const act1Out = interpolate(frame, [T.act2 - 6, T.act2 + 10], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
	const word = (text: string, at: number, extra: React.CSSProperties = {}) => {
		const s = pop(at, 14);
		return (
			<span key={text} style={{display: 'inline-block', marginRight: 34, opacity: Math.min(1, s * 1.6), transform: `translateY(${(1 - s) * 70}px)`, ...extra}}>
				{text}
			</span>
		);
	};

	// "IA" con glitch: cambia de letras, separa colores y tiembla
	const glitchOn = (frame >= 26 && frame < 44) || (frame >= 60 && frame < 66) || (frame >= 98 && frame < 104) || (frame >= 120 && frame < 126);
	const gx = glitchOn ? (random(`gx${frame}`) - 0.5) * 22 : 0;
	const glyphs = '#@%&*01/<>';
	const iaText =
		frame >= 26 && frame < 36
			? `${glyphs[Math.floor(random(`a${frame}`) * glyphs.length)]}${glyphs[Math.floor(random(`b${frame}`) * glyphs.length)]}`
			: 'IA';
	const iaS = pop(26, 9);

	const todaviaChars = Math.floor(interpolate(frame, [T.todavia, T.todavia + 18], [0, '(todavía)'.length], clamp));
	const strikeP = interpolate(frame, [T.strike, T.strike + 9], [0, 1], {...clamp, easing: ease});
	const porTiS = pop(T.porTi, 8);
	const deslizaP = fade(T.desliza);
	const arrowX = frame > T.desliza ? Math.sin((frame - T.desliza) / 4) * 8 : 0;

	// Constelación arriba a la derecha (como en el post)
	const dots: [number, number, string][] = [
		[700, 180, RED],
		[820, 260, GREEN],
		[960, 200, ORANGE],
		[1010, 330, YELLOW],
	];

	// ---------- ACTO 2: la lista ----------
	const items = [
		{n: '01', color: RED, text: 'Conocer a tus estudiantes por su nombre.'},
		{n: '02', color: GREEN, text: 'Leer el silencio de un salón.'},
		{n: '03', color: ORANGE, text: 'Inspirar a alguien a quedarse en la carrera.'},
	];
	const act2In = fade(T.act2, 10);
	const act2Out = interpolate(frame, [T.act3 - 10, T.act3], [0, 1], clamp);

	// ---------- ACTO 3: llamada a la acción ----------
	// Cortina amarilla que barre la pantalla para cambiar de acto
	const wipeIn = interpolate(frame, [T.act3 - 12, T.act3], [1, 0], {...clamp, easing: Easing.in(Easing.cubic)});
	const wipeOut = interpolate(frame, [T.act3, T.act3 + 12], [0, -1], {...clamp, easing: Easing.out(Easing.cubic)});
	const wipeY = frame < T.act3 ? wipeIn : wipeOut;
	const act3 = frame >= T.act3;

	const ruleP = interpolate(frame, [T.act3 + 4, T.act3 + 22], [0, 1], {...clamp, easing: ease});
	const circlesS = pop(T.act3 + 10, 18);
	const cienuS = pop(T.cienu, 7);
	const soloP = fade(T.solo, 12);
	const tuUnderline = interpolate(frame, [T.solo + 24, T.solo + 36], [0, 1], {...clamp, easing: ease});
	const enviaP = fade(T.envia, 12);
	const pillP = interpolate(frame, [T.pill, T.pill + 16], [0, 1], {...clamp, easing: ease});
	const urlChars = Math.floor(interpolate(frame, [T.pill + 10, T.pill + 30], [0, URL.length], clamp));
	const pulse = frame > T.pill + 40 ? 1 + Math.sin((frame - T.pill - 40) / 6) * 0.025 : 1;
	const badgeS = pop(T.badge, 11);

	const footerP = fade(14, 20);

	return (
		<AbsoluteFill style={{background: '#FFFFFF', fontFamily: sans, color: INK, overflow: 'hidden'}}>
			{sinMusica ? null : (
			<Audio
				src={staticFile('ia/music.wav')}
				volume={(f) => {
					let duck = 0;
					for (const [st, len] of activeVoice) {
						duck = Math.max(duck, interpolate(f, [st * 30 - 6, st * 30, (st + len) * 30, (st + len) * 30 + 10], [0, 1, 1, 0], clamp));
					}
					return 0.6 - duck * 0.25;
				}}
			/>
			)}
			{activeVoice.map(([st], i) => (
				<Sequence key={`vo${i}`} from={Math.round(st * 30)} layout="none">
					<Audio src={staticFile(`ia/vo/${String(i).padStart(2, '0')}.wav`)} volume={1} />
				</Sequence>
			))}
			{sfx.map(([f, file, v], i) => (
				<Sequence key={i} from={f} layout="none">
					<Audio src={staticFile(`sfx/${file}.wav`)} volume={v} />
				</Sequence>
			))}

			<AbsoluteFill style={{transform: `translate(${camX}px, ${camY}px)`}}>
				{/* Constelación (acto 1) */}
				<svg width={1080} height={420} style={{position: 'absolute', top: 0, left: 0, opacity: 1 - act1Out}}>
					{dots.slice(1).map(([x, y], i) => {
						const [px, py] = dots[i];
						const p = interpolate(frame, [10 + i * 8, 24 + i * 8], [0, 1], clamp);
						return <line key={i} x1={px} y1={py} x2={px + (x - px) * p} y2={py + (y - py) * p} stroke="#D5D9DF" strokeWidth={3} />;
					})}
					{dots.map(([x, y, c], i) => {
						const s = pop(6 + i * 8, 9);
						return <circle key={c} cx={x} cy={y} r={(i === 0 ? 14 : 11) * s * (1 + beat * 0.25)} fill={c} />;
					})}
				</svg>

				{/* Círculos concéntricos (acto 3) */}
				{act3 ? (
					<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
						<g transform={`translate(560 1020) scale(${circlesS * (1 + beat * 0.02)})`}>
							<circle r={440} fill="none" stroke={YELLOW} strokeOpacity={0.45} strokeWidth={4} strokeDasharray="34 22" transform={`rotate(${frame * 0.3})`} />
							<circle r={370} fill="none" stroke={YELLOW} strokeOpacity={0.4} strokeWidth={4} strokeDasharray="3 14" strokeLinecap="round" transform={`rotate(${-frame * 0.4})`} />
							<circle r={300} fill="none" stroke={RED} strokeOpacity={0.15} strokeWidth={4} />
						</g>
					</svg>
				) : null}

				{/* "IA" gigante de fondo en el acto 2 */}
				{frame >= T.act2 && !act3 ? (
					<div
						style={{
							position: 'absolute',
							right: -40,
							bottom: 330,
							fontWeight: 800,
							fontSize: 520,
							letterSpacing: -20,
							color: '#F2F3F5',
							opacity: act2In * (1 - act2Out),
							transform: `translateX(${beat * 6}px)`,
							textShadow: beat > 0.6 ? `${beat * 10}px 0 rgba(0,184,200,0.12), ${-beat * 10}px 0 rgba(210,31,42,0.12)` : 'none',
						}}
					>
						IA
					</div>
				) : null}

				<div style={{position: 'absolute', inset: 0, padding: '110px 90px 0 90px'}}>
					<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
						<Img src={staticFile('logo.png')} style={{width: 380, transform: `scale(${logoS})`, transformOrigin: 'left center', opacity: logoS}} />
						<div style={{marginTop: 30, fontFamily: mono, fontWeight: 700, fontSize: 40, letterSpacing: 4, color: '#5B6575', opacity: fade(16) * counterFlip, transform: `translateY(${(1 - counterFlip) * -14}px)`}}>
							{counter} / 03
						</div>
					</div>

					{/* ACTO 1 */}
					{frame < T.act2 + 12 ? (
						<div style={{position: 'absolute', left: 90, right: 60, top: 600, opacity: 1 - act1Out, transform: `translateY(${-act1Out * 160}px)`}}>
							<div style={{fontWeight: 800, fontSize: 150, lineHeight: 1, letterSpacing: -5, whiteSpace: 'nowrap'}}>
								{word('Lo', 14)}
								{word('que', 19)}
								{word('la', 22)}
								<span
									style={{
										display: 'inline-block',
										transform: `translateX(${gx}px) scale(${0.4 + 0.6 * iaS}) skewX(${glitchOn ? gx * 0.6 : 0}deg)`,
										opacity: Math.min(1, iaS * 2),
										textShadow: glitchOn ? `${6 + Math.abs(gx) * 0.5}px 0 ${CYAN}, ${-6 - Math.abs(gx) * 0.5}px 0 ${RED}` : 'none',
									}}
								>
									{iaText}
								</span>
							</div>

							<div style={{position: 'relative', display: 'inline-block', marginTop: 26, fontFamily: mono, fontWeight: 700, fontSize: 80, color: GRAY, height: 96}}>
								{'(todavía)'.slice(0, todaviaChars)}
								<div style={{position: 'absolute', left: -6, right: -6, top: '50%', height: 9, background: RED, borderRadius: 5, transform: `scaleX(${strikeP})`, transformOrigin: 'left'}} />
							</div>

							<div style={{marginTop: 40, fontWeight: 800, fontSize: 150, lineHeight: 1.05, letterSpacing: -5, whiteSpace: 'nowrap'}}>
								<div>
									{word('no', 106)}
									{word('puede', 113)}
								</div>
								<div>
									{word('hacer', 122)}
									<span
										style={{
											display: 'inline-block',
											opacity: porTiS > 0.01 ? 1 : 0,
											transform: `scale(${0.3 + 0.7 * porTiS}) rotate(${(1 - porTiS) * -8}deg)`,
											transformOrigin: 'left bottom',
											background: `linear-gradient(90deg, ${RED}, ${ORANGE})`,
											WebkitBackgroundClip: 'text',
											backgroundClip: 'text',
											color: 'transparent',
											paddingRight: 8,
										}}
									>
										por ti
									</span>
								</div>
							</div>

							<div style={{marginTop: 70, fontFamily: mono, fontWeight: 700, fontSize: 46, letterSpacing: 10, color: GREEN, opacity: deslizaP, display: 'flex', alignItems: 'center', gap: 26}}>
								DESLIZA <span style={{color: YELLOW, transform: `translateX(${arrowX}px)`, display: 'inline-block'}}>→</span>
							</div>
						</div>
					) : null}

					{/* ACTO 2 */}
					{frame >= T.act2 && !act3 ? (
						<div style={{position: 'absolute', left: 90, right: 90, top: 560, opacity: 1 - act2Out, transform: `translateX(${-act2Out * 120}px)`}}>
							{items.map(({n, color, text}, i) => {
								const at = T.items[i];
								if (frame < at - 2) return null;
								const ruleW = interpolate(frame, [at, at + 14], [0, 1], {...clamp, easing: ease});
								const numS = pop(at + 4, 10);
								const next = T.items[i + 1];
								const dim = next !== undefined ? interpolate(frame, [next, next + 10, 380, 392], [1, 0.4, 0.4, 1], clamp) : 1;
								const stampS = spring({frame: frame - at - 26, fps, config: {damping: 10, stiffness: 180}});
								const words = text.split(' ');
								return (
									<div key={n} style={{position: 'relative', paddingTop: 34, paddingBottom: 34, opacity: dim}}>
										<div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: color, transform: `scaleX(${ruleW})`, transformOrigin: 'left'}} />
										<div style={{display: 'flex', gap: 32}}>
											<div style={{width: 104, flexShrink: 0}}>
												<div style={{fontFamily: mono, fontWeight: 700, fontSize: 64, color, transform: `scale(${numS})`, transformOrigin: 'left center', marginTop: 4}}>{n}</div>
												<div
													style={{
														marginTop: 14,
														display: 'inline-flex',
														alignItems: 'center',
														gap: 4,
														border: `3px solid ${RED}`,
														color: RED,
														borderRadius: 10,
														padding: '2px 10px',
														fontFamily: mono,
														fontWeight: 700,
														fontSize: 26,
														opacity: stampS > 0.02 ? 1 : 0,
														transform: `scale(${2.2 - 1.2 * stampS}) rotate(-10deg)`,
													}}
												>
													IA ✕
												</div>
											</div>
											<div style={{fontWeight: 800, fontSize: 74, lineHeight: 1.1, letterSpacing: -2}}>
												{words.map((w, k) => {
													const s = pop(at + 6 + k * 3, 15);
													return (
														<span key={k} style={{display: 'inline-block', marginRight: 20, opacity: Math.min(1, s * 1.6), transform: `translateY(${(1 - s) * 40}px)`}}>
															{w}
														</span>
													);
												})}
											</div>
										</div>
									</div>
								);
							})}
						</div>
					) : null}

					{/* ACTO 3 */}
					{act3 ? (
						<div style={{position: 'absolute', left: 90, right: 70, top: 470}}>
							<div style={{height: 6, background: YELLOW, transform: `scaleX(${ruleP})`, transformOrigin: 'left'}} />
							<div style={{display: 'flex', gap: 30, marginTop: 40}}>
								<div style={{fontFamily: mono, fontWeight: 700, fontSize: 64, color: GOLD, marginTop: 30, transform: `scale(${pop(T.act3 + 6, 10)})`, transformOrigin: 'left center', width: 90, flexShrink: 0}}>04</div>
								<div style={{fontWeight: 800, fontSize: 118, lineHeight: 1.05, letterSpacing: -4}}>
									{[
										{w: 'Presentar', at: T.act3 + 8, c: INK},
										{w: 'tu', at: T.act3 + 22, c: GREEN},
										{w: 'experiencia', at: T.act3 + 28, c: GREEN},
										{w: 'en', at: T.act3 + 40, c: INK},
										{w: 'el', at: T.act3 + 44, c: INK},
									].map(({w, at, c}) => {
										const s = pop(at, 14);
										return (
											<span key={w} style={{display: 'inline-block', marginRight: 26, color: c, opacity: Math.min(1, s * 1.6), transform: `translateY(${(1 - s) * 60}px)`}}>
												{w}
											</span>
										);
									})}
									<span
										style={{
											display: 'inline-block',
											opacity: cienuS > 0.01 ? 1 : 0,
											transform: `scale(${0.3 + 0.7 * cienuS})`,
											transformOrigin: 'left center',
											whiteSpace: 'nowrap',
										}}
									>
										CIENU 2027.
									</span>
								</div>
							</div>

							<div style={{marginTop: 50, fontWeight: 500, fontSize: 48, lineHeight: 1.35, opacity: soloP, transform: `translateY(${(1 - soloP) * 30}px)`}}>
								Eso solo lo puedes hacer{' '}
								<span style={{position: 'relative', fontWeight: 800, color: RED}}>
									tú.
									<span style={{position: 'absolute', left: -2, right: 4, bottom: 2, height: 12, borderRadius: 6, background: YELLOW, transform: `scaleX(${tuUnderline})`, transformOrigin: 'left', zIndex: -1}} />
								</span>
							</div>
							<div style={{fontWeight: 500, fontSize: 48, lineHeight: 1.35, opacity: enviaP, transform: `translateY(${(1 - enviaP) * 30}px)`}}>
								Envía tu resumen hasta el <b style={{fontWeight: 800, whiteSpace: 'nowrap'}}>16 de enero.</b>
							</div>

							<div
								style={{
									marginTop: 56,
									display: 'inline-flex',
									alignItems: 'center',
									gap: 22,
									background: GREEN,
									color: '#fff',
									borderRadius: 999,
									padding: '30px 44px',
									fontFamily: mono,
									fontWeight: 700,
									fontSize: 40,
									opacity: pillP > 0 ? 1 : 0,
									transform: `scale(${(0.6 + 0.4 * pillP) * pulse})`,
									transformOrigin: 'left center',
									minWidth: 200 + 600 * pillP,
									height: 112,
									boxSizing: 'border-box',
								}}
							>
								{URL.slice(0, urlChars)}
								<span style={{color: YELLOW, opacity: urlChars === URL.length ? 1 : 0}}>→</span>
							</div>

							<div style={{marginTop: 50}}>
								<div
									style={{
										display: 'inline-flex',
										alignItems: 'center',
										gap: 18,
										border: `4px solid ${GREEN}`,
										borderRadius: 999,
										padding: '20px 36px',
										background: '#fff',
										fontFamily: mono,
										fontWeight: 700,
										fontSize: 38,
										letterSpacing: 4,
										color: GREEN,
										opacity: badgeS > 0.01 ? 1 : 0,
										transform: `scale(${badgeS})`,
										transformOrigin: 'left center',
									}}
								>
									<PinIcon size={44} /> PRESENCIAL <span style={{color: YELLOW}}>+</span> <ScreenIcon size={44} /> VIRTUAL
								</div>
							</div>
						</div>
					) : null}
				</div>

				{/* Logos de las instituciones */}
				<div style={{position: 'absolute', left: 90, right: 90, bottom: 90, opacity: footerP}}>
					<div style={{height: 2, background: '#E4E7EB', marginBottom: 40}} />
					<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
						{['ridmae.png', 'cuc.png', 'cualtos.png'].map((f) => (
							<Img key={f} src={staticFile(f)} style={{height: f === 'ridmae.png' ? 80 : 92, mixBlendMode: 'multiply'}} />
						))}
					</div>
				</div>
			</AbsoluteFill>

			<div style={{position: 'absolute', top: 0, left: 0, right: 0}}>{bar}</div>
			<div style={{position: 'absolute', bottom: 0, left: 0, right: 0}}>{bar}</div>

			{/* Cortina amarilla entre el acto 2 y el 3 */}
			{frame >= T.act3 - 12 && frame <= T.act3 + 12 ? (
				<div style={{position: 'absolute', inset: 0, background: YELLOW, transform: `translateY(${wipeY * 100}%)`}} />
			) : null}
			{/* Destello en el golpe de "por ti" */}
			<div style={{position: 'absolute', inset: 0, background: '#fff', opacity: frame >= T.porTi ? interpolate(frame, [T.porTi, T.porTi + 6], [0.5, 0], clamp) : 0, pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};
