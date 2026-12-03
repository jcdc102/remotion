import { AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/google-fonts/Poppins";

// Reel navideño en inglés para turistas extranjeros: «Spend Christmas in Puerto Vallarta». 30 s, 1080x1920.
// Clips de Pexels (créditos en fuentes.md). Faltan: fuegos artificiales del Malecón (rótulo «FALTA CLIP»),
// logo.png (rótulo «FALTA LOGO») y musica.mp3 (provisional: public/musica-diciembre.mp3, pista de vidIQ de Julio).
export const DURACION_NAVIDAD = 900;

const { fontFamily: F } = loadFont("normal", { weights: ["800", "900"], subsets: ["latin", "latin-ext"] });
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ROJO = "#D62839";
const ORO = "#F2C14E";
const T = 10; // fotogramas de transición suave entre escenas

type Escena = { desde: number; hasta: number; clip: string | null; inicio: number; texto: string; clave: string; zoom: [number, number]; origen: string; ancho: boolean };
const ESCENAS: Escena[] = [
  { desde: 0, hasta: 90, clip: "playa.mp4", inicio: 0, texto: "Dear Santa, no snow this year.", clave: "snow", zoom: [1.35, 1.42], origen: "55% 4%", ancho: false },
  { desde: 90, hasta: 240, clip: "luces.mp4", inicio: 0, texto: "Give me lights by the ocean.", clave: "lights", zoom: [1.0, 1.08], origen: "50% 50%", ancho: false },
  { desde: 240, hasta: 420, clip: "ballena.mp4", inicio: 0, texto: "And humpback whales.", clave: "whales.", zoom: [1.0, 1.06], origen: "50% 50%", ancho: false },
  { desde: 420, hasta: 570, clip: "comida.mp4", inicio: 0, texto: "Tacos and warm ponche.", clave: "ponche.", zoom: [1.04, 1.1], origen: "50% 50%", ancho: false },
  { desde: 570, hasta: 750, clip: null, inicio: 0, texto: "New Year's Eve on the Malecón.", clave: "Malecón.", zoom: [1, 1], origen: "50% 50%", ancho: false },
  { desde: 750, hasta: 900, clip: "iglesia.mp4", inicio: 0, texto: "Spend Christmas in Puerto Vallarta.", clave: "Puerto", zoom: [1.0, 1.06], origen: "50% 45%", ancho: true },
];

const FaltaClip: React.FC<{ nombre: string }> = ({ nombre }) => (
  <AbsoluteFill style={{ background: "repeating-linear-gradient(45deg, #3a1a1d 0 60px, #2a1214 60px 120px)", alignItems: "center", justifyContent: "center" }}>
    <div style={{ padding: "30px 50px", border: `6px dashed ${ORO}`, borderRadius: 30, textAlign: "center", marginTop: 500 }}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 90, color: ORO }}>FALTA CLIP</div>
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: 40, color: "#fff" }}>{nombre}</div>
    </div>
  </AbsoluteFill>
);

const Toma: React.FC<{ e: Escena }> = ({ e }) => {
  const frame = useCurrentFrame();
  const dur = e.hasta - e.desde;
  const z = interpolate(frame, [0, dur + T], e.zoom);
  if (!e.clip) return <FaltaClip nombre="fuegos.mp4 · fuegos artificiales en la bahía (Malecón)" />;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: e.origen, filter: "saturate(1.15) contrast(1.05)" }}>
        <Video src={staticFile(`navidad/${e.clip}`)} muted trimBefore={Math.round(e.inicio * 30)} objectFit="cover" style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Texto grande, blanco con sombra, palabra por palabra; la palabra clave en dorado con subrayado rojo.
const Texto: React.FC<{ e: Escena }> = ({ e }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palabras = e.texto.split(" ");
  const sale = interpolate(frame, [e.hasta - e.desde - 8, e.hasta - e.desde + 2], [1, 0], clamp);
  const final = e.texto.startsWith("Spend");
  return (
    <div style={{ position: "absolute", left: 90, right: 170, top: final ? 380 : 420, display: "flex", flexWrap: "wrap", gap: "0 22px", opacity: sale }}>
      {palabras.map((p, k) => {
        const s = spring({ frame: frame - 6 - k * 4, fps, config: { damping: 14, mass: 0.7 } });
        const clave = p === e.clave || (final && p.startsWith("Vallarta"));
        return (
          <span key={k} style={{ display: "inline-block", overflow: "hidden", paddingBottom: 14, marginBottom: -14 }}>
            <span style={{ display: "inline-block", position: "relative", fontFamily: F, fontWeight: 900, fontSize: final ? 104 : 96, lineHeight: 1.08, letterSpacing: -1.5, color: clave ? ORO : "#FFFFFF", textShadow: "0 6px 22px rgba(0,0,0,0.65), 0 2px 4px rgba(0,0,0,0.6)", transform: `translateY(${(1 - s) * 105}%)` }}>
              {p}
              {clave ? <span style={{ position: "absolute", left: 0, bottom: 4, height: 9, width: `${interpolate(frame, [18 + k * 4, 34 + k * 4], [0, 100], clamp)}%`, borderRadius: 5, background: ROJO }} /> : null}
            </span>
          </span>
        );
      })}
    </div>
  );
};

const Destellos: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 18 }).map((_, i) => {
        const t = ((frame * (0.5 + (i % 4) * 0.15) + i * 61) % 300) / 300;
        return <div key={i} style={{ position: "absolute", left: (i * 157) % 1000 + 40, top: 1900 - t * 2000, width: 8 + (i % 3) * 5, height: 8 + (i % 3) * 5, borderRadius: "50%", background: i % 3 === 0 ? ROJO : ORO, opacity: 0.55 * Math.sin(t * Math.PI), filter: "blur(1px)", boxShadow: `0 0 12px ${i % 3 === 0 ? ROJO : ORO}` }} />;
      })}
    </AbsoluteFill>
  );
};

const Logo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 790, fps, config: { damping: 13 } });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", transform: `scale(${s})`, opacity: Math.min(1, s * 1.5) }}>
      <div style={{ width: 300, height: 300, borderRadius: 40, border: `6px dashed ${ORO}`, background: "rgba(40,10,12,0.55)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 52, color: ORO }}>FALTA</div>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 52, color: "#fff" }}>LOGO</div>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 24, color: "rgba(255,255,255,0.8)" }}>logo.png</div>
      </div>
    </div>
  );
};

export const NavidadPV: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {ESCENAS.map((e, i) => {
        const dur = e.hasta - e.desde;
        const entra = i === 0 ? 1 : interpolate(frame, [e.desde - T, e.desde], [0, 1], clamp);
        return (
          <Sequence key={i} from={Math.max(0, e.desde - T)} durationInFrames={dur + T * 2}>
            <AbsoluteFill style={{ opacity: entra }}>
              <Toma e={e} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      {/* Tono cálido, viñeta y franja oscura arriba para leer el texto */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(60,20,10,0.10), rgba(255,140,60,0.12))", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,6,4,0.55) 0%, rgba(20,6,4,0.25) 35%, transparent 55%, transparent 75%, rgba(20,6,4,0.45) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.5) 100%)" }} />
      <Destellos />
      {ESCENAS.map((e, i) => (
        <Sequence key={`t${i}`} from={e.desde} durationInFrames={e.hasta - e.desde + 2}>
          <Texto e={{ ...e, desde: 0, hasta: e.hasta - e.desde }} />
        </Sequence>
      ))}
      <Logo />
      <Audio src={staticFile("musica-diciembre.mp3")} volume={(f) => 0.8 * interpolate(f, [0, 10, DURACION_NAVIDAD - 40, DURACION_NAVIDAD], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};
