import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont as cargarTitulo } from "@remotion/google-fonts/YoungSerif";
import { loadFont as cargarTexto } from "@remotion/google-fonts/Outfit";

// Casa familiar Estrella, video 2: «Antes de reservar» (preguntas frecuentes), español e inglés.
// Mismos datos verificados del anuncio que el video 1 (ver fuentes.md); nada de precio ni teléfono.
// Voces de biblioteca: «Ale Rodriguez» (es) y «Jaclyn» (en), cortadas en sus silencios; tiempos por palabra de Whisper.
const { fontFamily: T } = cargarTitulo("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });
const { fontFamily: X } = cargarTexto("normal", { weights: ["500", "700", "800"], subsets: ["latin", "latin-ext"] });

export const DURACION_CASA_FAQ = 1283;
export const DURACION_CASA_FAQ_EN = 1319;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.65, 0, 0.35, 1);

// Paleta «noche estrellada en el desierto» (distinta del video 1: terracota y salvia).
const P = { noche: "#14213D", nocheClara: "#24365E", oro: "#FCA311", crema: "#F7F1E3", rosa: "#E5989B", blanco: "#FFFFFF", tinta: "#1B1B2F" };

type Idioma = "es" | "en";
// Inicio de cada escena y, en cada pregunta, el fotograma en que se oye la respuesta.
const TIEMPOS: Record<Idioma, { E: number[]; resp: number[]; clave: number; airbnb: number; total: number }> = {
  es: { E: [0, 216, 343, 506, 640, 787, 906, 1035, DURACION_CASA_FAQ], resp: [268, 394, 558, 682, 838, 962], clave: 126, airbnb: 1132, total: DURACION_CASA_FAQ },
  en: { E: [0, 210, 348, 522, 663, 824, 939, 1069, DURACION_CASA_FAQ_EN], resp: [263, 390, 573, 699, 855, 989], clave: 120, airbnb: 1157, total: DURACION_CASA_FAQ_EN },
};

const TXT = {
  es: {
    gancho: "¿Vienes a Los Algodones?",
    titulo: "Antes de reservar",
    sub: "las preguntas que todos hacen",
    otra: "¿Otra duda? Pregúntanos 👇",
    busca: "Búscala en Airbnb",
    voz: "voz-casa-faq.mp3",
  },
  en: {
    gancho: "Heading to Los Algodones?",
    titulo: "Before you book",
    sub: "the questions everyone asks",
    otra: "Another question? Ask us 👇",
    busca: "Find it on Airbnb",
    voz: "voz-casa-faq-en.mp3",
  },
};

type Pregunta = { fotos: string[]; q: Record<Idioma, string>; a: Record<Idioma, string>; chips: Record<Idioma, string[]>; icono: string };
const PREGUNTAS: Pregunta[] = [
  { fotos: ["rec1a", "rec2a"], icono: "🛏️", q: { es: "¿Cuántas personas caben?", en: "How many people does it sleep?" }, a: { es: "Hasta 10", en: "Up to 10" }, chips: { es: ["2 recámaras"], en: ["2 bedrooms"] } },
  { fotos: ["sala1"], icono: "❄️", q: { es: "¿Tiene aire acondicionado?", en: "Does it have A/C?" }, a: { es: "Sí", en: "Yes" }, chips: { es: ["Sala", "Comedor", "Recámaras"], en: ["Living room", "Dining room", "Bedrooms"] } },
  { fotos: [], icono: "🚗", q: { es: "¿Queda lejos de la frontera?", en: "How far is the border?" }, a: { es: "≈ 10 min", en: "≈ 10 min" }, chips: { es: ["del cruce fronterizo"], en: ["to the border crossing"] } },
  { fotos: ["fachada"], icono: "🅿️", q: { es: "¿Hay dónde estacionar?", en: "Is there parking?" }, a: { es: "Sí, cochera", en: "Yes, private" }, chips: { es: ["Sin escalones"], en: ["No stairs"] } },
  { fotos: ["sala2"], icono: "🐾", q: { es: "¿Puedo llevar a mi mascota?", en: "Can I bring my pet?" }, a: { es: "Sí", en: "Yes" }, chips: { es: ["1 mascota"], en: ["1 pet welcome"] } },
  { fotos: ["comedor2"], icono: "💻", q: { es: "¿Y si tengo que trabajar?", en: "What if I need to work?" }, a: { es: "Wifi", en: "Wi-Fi" }, chips: { es: ["Área de trabajo"], en: ["Workspace"] } },
];

const usePop = (desde: number, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - desde, fps, config: { damping, mass: 0.9 } });
};

// Cielo nocturno con estrellas que titilan y una estrella fugaz de vez en cuando.
const Cielo: React.FC = () => {
  const frame = useCurrentFrame();
  const fugaz = (frame % 150) / 40;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 0%, ${P.nocheClara} 0%, ${P.noche} 55%, #0B1426 100%)` }}>
      {new Array(70).fill(0).map((_, i) => {
        const x = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);
        const y = Math.abs((Math.sin(i * 78.233) * 12345.678) % 1);
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame / 20 + i * 1.7));
        const s = i % 7 === 0 ? 6 : 3;
        return <div key={i} style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, width: s, height: s, borderRadius: s, background: i % 5 === 0 ? P.oro : P.blanco, opacity: tw }} />;
      })}
      {fugaz < 1 ? (
        <div style={{ position: "absolute", left: 650 + fugaz * 300, top: 220 + fugaz * 140, width: 160, height: 3, borderRadius: 2, background: `linear-gradient(90deg, transparent, ${P.oro})`, transform: "rotate(25deg)", opacity: 1 - fugaz }} />
      ) : null}
      {/* Silueta de cerros del desierto al fondo */}
      <svg width={1080} height={320} viewBox="0 0 1080 320" style={{ position: "absolute", bottom: 0, left: 0 }}>
        <path d="M0 220 L140 150 L260 200 L420 110 L560 190 L700 140 L860 210 L1000 160 L1080 190 L1080 320 L0 320 Z" fill="#0E1A33" />
        <path d="M0 270 L180 230 L360 260 L540 220 L720 255 L900 230 L1080 250 L1080 320 L0 320 Z" fill="#09122A" />
      </svg>
    </AbsoluteFill>
  );
};

const Escena: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: suave });
  const fuera = interpolate(frame, [dur - 10, dur], [1, 0], clamp);
  return <AbsoluteFill style={{ opacity: Math.min(k, fuera), transform: `translateY(${(1 - k) * 40}px)` }}>{children}</AbsoluteFill>;
};

// Burbuja de mensaje del huésped (la pregunta) que aparece «escribiendo…» y luego el texto.
const Burbuja: React.FC<{ t: string }> = ({ t }) => {
  const frame = useCurrentFrame();
  const p = usePop(0, 13);
  const escribe = frame < 10;
  return (
    <div style={{ position: "absolute", left: 80, right: 150, top: 300, display: "flex", justifyContent: "flex-start" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 16, transform: `scale(${p})`, transformOrigin: "0% 100%" }}>
        <div style={{ width: 70, height: 70, borderRadius: 35, background: P.rosa, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38 }}>🙋</div>
        <div style={{ maxWidth: 680, padding: "24px 34px", borderRadius: "36px 36px 36px 8px", background: P.crema, fontFamily: X, fontWeight: 700, fontSize: 50, color: P.tinta, lineHeight: 1.15 }}>
          {escribe ? <span style={{ letterSpacing: 6 }}>{".".repeat(1 + Math.floor(frame / 3) % 3)}</span> : t}
        </div>
      </div>
    </div>
  );
};

// Tarjeta con la(s) foto(s) del anuncio y la respuesta encima.
const Respuesta: React.FC<{ p: Pregunta; idioma: Idioma; desde: number; dur: number }> = ({ p, idioma, desde, dur }) => {
  const frame = useCurrentFrame();
  const foto = usePop(6, 16);
  const r = usePop(desde, 11);
  const zoom = interpolate(frame, [0, dur], [1.04, 1.14]);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 80,
          width: 850,
          top: 560,
          height: 640,
          borderRadius: 40,
          overflow: "hidden",
          border: `8px solid ${P.crema}`,
          boxShadow: "0 30px 70px rgba(0,0,0,0.5)",
          display: "flex",
          gap: 8,
          background: P.crema,
          transform: `translateY(${(1 - foto) * 80}px) rotate(${(1 - foto) * 3}deg)`,
          opacity: foto,
        }}
      >
        {p.fotos.length === 0 ? <Ruta idioma={idioma} /> : null}
        {p.fotos.map((f) => (
          <div key={f} style={{ flex: 1, overflow: "hidden" }}>
            <Img src={staticFile(`casa/${f}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
          </div>
        ))}
      </div>
      {/* Sello de respuesta */}
      <div style={{ position: "absolute", left: 120, top: 1110, display: "flex", alignItems: "center", gap: 18, transform: `scale(${r})`, transformOrigin: "0% 50%" }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: P.oro, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 62, boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>{p.icono}</div>
        <div style={{ padding: "18px 34px", borderRadius: 30, background: P.oro, fontFamily: T, fontSize: 64, color: P.tinta, boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>{p.a[idioma]}</div>
      </div>
      <div style={{ position: "absolute", left: 120, right: 150, top: 1260, display: "flex", flexWrap: "wrap", gap: 14 }}>
        {p.chips[idioma].map((c, i) => {
          const k = usePop(desde + 10 + i * 8, 12);
          return (
            <div key={c} style={{ padding: "12px 26px", borderRadius: 999, background: "rgba(247,241,227,0.95)", fontFamily: X, fontWeight: 800, fontSize: 36, color: P.noche, transform: `scale(${k})` }}>
              ✓ {c}
            </div>
          );
        })}
      </div>
    </>
  );
};

// Esquema (no es un mapa real): la casa, un camino punteado y el cruce fronterizo, con un auto que lo recorre.
const Ruta: React.FC<{ idioma: Idioma }> = ({ idioma }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [20, 90], [0, 1], { ...clamp, easing: suave });
  const x = 170 + k * 400;
  return (
    <div style={{ position: "relative", flex: 1, background: `linear-gradient(180deg, ${P.crema} 0%, #EADBC0 100%)` }}>
      <div style={{ position: "absolute", left: 150, right: 160, top: 330, borderTop: `10px dashed ${P.noche}`, opacity: 0.5 }} />
      <div style={{ position: "absolute", left: 150, top: 330, width: 520 * k, borderTop: `10px solid ${P.oro}` }} />
      <div style={{ position: "absolute", left: 60, top: 200, textAlign: "center", width: 180 }}>
        <div style={{ fontSize: 110 }}>🏡</div>
        <div style={{ fontFamily: X, fontWeight: 800, fontSize: 30, color: P.noche }}>Casa Estrella</div>
      </div>
      <div style={{ position: "absolute", right: 50, top: 200, textAlign: "center", width: 200 }}>
        <div style={{ fontSize: 110 }}>🛂</div>
        <div style={{ fontFamily: X, fontWeight: 800, fontSize: 30, color: P.noche }}>{idioma === "es" ? "Cruce" : "Border"}</div>
      </div>
      <div style={{ position: "absolute", left: x - 40, top: 270, fontSize: 80, transform: "scaleX(-1)" }}>🚗</div>
    </div>
  );
};

const Intro: React.FC<{ idioma: Idioma; clave: number }> = ({ idioma, clave }) => {
  const frame = useCurrentFrame();
  const t = TXT[idioma];
  const a = usePop(0, 12);
  const b = usePop(clave - 30, 14);
  const estrella = usePop(4, 8);
  return (
    <>
      <div style={{ position: "absolute", left: 80, right: 150, top: 290, textAlign: "center", fontFamily: X, fontWeight: 700, fontSize: 50, color: P.rosa, transform: `scale(${a})` }}>{t.gancho}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", fontSize: 150, transform: `scale(${estrella}) rotate(${frame * 0.6}deg)` }}>⭐</div>
      <div style={{ position: "absolute", left: 80, right: 150, top: 620, textAlign: "center", opacity: b, transform: `translateY(${(1 - b) * 50}px)` }}>
        <div style={{ fontFamily: T, fontSize: 112, color: P.crema, lineHeight: 1.05 }}>{t.titulo}…</div>
        <div style={{ marginTop: 22, fontFamily: X, fontWeight: 700, fontSize: 48, color: P.oro }}>{t.sub}</div>
      </div>
      <div style={{ position: "absolute", left: 80, width: 850, top: 960, height: 380, borderRadius: 36, overflow: "hidden", border: `8px solid ${P.crema}`, opacity: b }}>
        <Img src={staticFile("casa/fachada.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 60%", transform: `scale(${1.05 + frame * 0.0006})` }} />
      </div>
    </>
  );
};

const Final: React.FC<{ idioma: Idioma; airbnb: number }> = ({ idioma, airbnb }) => {
  const frame = useCurrentFrame();
  const t = TXT[idioma];
  const a = usePop(0, 12);
  const b = usePop(airbnb, 12);
  return (
    <>
      <div style={{ position: "absolute", left: 80, right: 150, top: 300, textAlign: "center", fontFamily: X, fontWeight: 800, fontSize: 52, color: P.crema, transform: `scale(${a})` }}>{t.otra}</div>
      <div style={{ position: "absolute", left: 80, width: 850, top: 430, height: 560, borderRadius: 40, overflow: "hidden", border: `8px solid ${P.crema}`, transform: `scale(${0.9 + 0.1 * a})`, opacity: a }}>
        <Img src={staticFile("casa/fachada.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + frame * 0.0008})` }} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 150, top: 1030, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: b, transform: `translateY(${(1 - b) * 40}px)` }}>
        <div style={{ fontFamily: X, fontWeight: 700, fontSize: 40, color: P.rosa }}>{t.busca}</div>
        <div style={{ padding: "20px 40px", borderRadius: 30, background: P.oro, fontFamily: T, fontSize: 66, color: P.tinta, textAlign: "center" }}>⭐ Casa familiar Estrella</div>
        <div style={{ fontFamily: X, fontWeight: 700, fontSize: 34, color: P.crema, opacity: 0.85 }}>Los Algodones, B.C.</div>
      </div>
    </>
  );
};

const Encabezado: React.FC<{ E: number[] }> = ({ E }) => {
  const frame = useCurrentFrame();
  const n = E.length - 1;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 70 }}>
      <div style={{ display: "flex", gap: 8 }}>
        {E.slice(0, n).map((e, i) => {
          const k = interpolate(frame, [e, E[i + 1]], [0, 1], clamp);
          return (
            <div key={e} style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.22)", overflow: "hidden" }}>
              <div style={{ width: `${k * 100}%`, height: "100%", background: P.oro }} />
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 16, fontFamily: X, fontWeight: 700, fontSize: 30, color: P.crema, opacity: 0.85 }}>⭐ Casa familiar Estrella</div>
    </div>
  );
};

const Faq: React.FC<{ idioma: Idioma }> = ({ idioma }) => {
  const { E, resp, clave, airbnb, total } = TIEMPOS[idioma];
  return (
    <AbsoluteFill style={{ background: P.noche }}>
      <Cielo />
      <Sequence from={E[0]} durationInFrames={E[1] - E[0]}>
        <Escena dur={E[1] - E[0]}>
          <Intro idioma={idioma} clave={clave} />
        </Escena>
      </Sequence>
      {PREGUNTAS.map((p, i) => {
        const de = E[i + 1];
        const dur = E[i + 2] - de;
        return (
          <Sequence key={i} from={de} durationInFrames={dur}>
            <Escena dur={dur}>
              <Burbuja t={p.q[idioma]} />
              <Respuesta p={p} idioma={idioma} desde={resp[i] - de} dur={dur} />
            </Escena>
          </Sequence>
        );
      })}
      <Sequence from={E[7]} durationInFrames={total - E[7]}>
        <Escena dur={total - E[7] + 20}>
          <Final idioma={idioma} airbnb={airbnb - E[7]} />
        </Escena>
      </Sequence>
      <Encabezado E={E} />
      <Audio src={staticFile(TXT[idioma].voz)} />
      <Audio src={staticFile("musica-casa-faq.mp3")} volume={(f) => interpolate(f, [0, 15, total - 45, total], [0, 0.14, 0.14, 0], clamp)} />
      {E.slice(1, -1).map((f) => (
        <Sequence key={`w${f}`} from={f} durationInFrames={30}>
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.1} />
        </Sequence>
      ))}
      {E.slice(1, 7).map((f) => (
        <Sequence key={`n${f}`} from={f + 10} durationInFrames={30}>
          <Audio src={staticFile("sfx/notificacion.wav")} volume={0.16} />
        </Sequence>
      ))}
      {resp.map((f) => (
        <Sequence key={`d${f}`} from={f} durationInFrames={30}>
          <Audio src={staticFile("sfx/ding.wav")} volume={0.14} />
        </Sequence>
      ))}
      <Sequence from={airbnb} durationInFrames={30}>
        <Audio src={staticFile("sfx/brillo.wav")} volume={0.2} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const CasaFaq: React.FC = () => <Faq idioma="es" />;
export const CasaFaqEN: React.FC = () => <Faq idioma="en" />;
