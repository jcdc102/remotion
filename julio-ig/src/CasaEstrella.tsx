import { AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont as cargarFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as cargarNunito } from "@remotion/google-fonts/Nunito";

// Recorrido de «Casa familiar Estrella» (Airbnb, Los Algodones), 60 s vertical.
// Fotos recortadas de las capturas del anuncio que mandó Julio. Datos sólo del anuncio (descripción, amenidades y la única reseña).
// Voz: «Ale Rodriguez» en español y «Jaclyn» en inglés (biblioteca de ElevenLabs), cortada por frase y colocada al inicio de cada escena. Música: vidIQ.
const { fontFamily: TITULO } = cargarFraunces("normal", { weights: ["600", "700"], subsets: ["latin"] });
const { fontFamily: TEXTO } = cargarNunito("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });

const P = { terracota: "#C0603A", arena: "#EAD9BD", arenaClara: "#F7EFE2", salvia: "#8BA888", salviaOscura: "#5B7758", cafe: "#3E2A1E" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CRUCE = 14;

type Mov = "zoom" | "izq" | "der";
type Escena =
  | { tipo: "foto"; fotos: string[]; texto: string; mov: Mov }
  | { tipo: "tarjeta"; iconos: string[]; texto: string; fondo: string; tinta: string; grande: string | null }
  | { tipo: "resena" }
  | { tipo: "final" };

type Idioma = "es" | "en";
// Inicio de cada escena = inicio de su frase en la voz (menos 0.15 s). La voz se corta en los silencios reales (silencedetect), no con los tiempos de ElevenLabs, que venían corridos.
const INICIOS: Record<Idioma, number[]> = {
  es: [0, 111, 247, 345, 469, 618, 716, 803, 937, 1053, 1152, 1255, 1403, 1569],
  en: [0, 138, 275, 377, 501, 642, 738, 817, 932, 1049, 1146, 1246, 1396, 1564],
};
export const DURACION_CASA = 1798;
export const DURACION_CASA_EN = 1800;
const VOZ: Record<Idioma, string> = { es: "voz-casa.mp3", en: "voz-casa-en.mp3" };

// Versión en inglés para turistas de EE. UU. (matrimonial = full bed)
const TEXTO_EN = [
  "Heading to Los Algodones?",
  "Living room with AC",
  "Room for everyone",
  "Full kitchen",
  "Bedroom 1: queen bed",
  "Bedroom 2: two full beds",
  "Full bathroom",
  "guests",
  "AC in living, dining & bedrooms",
  "Yard, fire pit & washer",
  "Wi-Fi & workspace",
  "Private parking, no stairs, 1 pet welcome",
];
const T: Record<Idioma, { grande: string; resena: string; cita: string; huesped: string; pastilla: string; reserva: string }> = {
  es: { grande: "Hasta 10", resena: "Primera reseña", cita: "«Seguro, limpio, espacioso»", huesped: "Huésped en Airbnb", pastilla: "A 10 min del cruce fronterizo", reserva: "Reserva en Airbnb:" },
  en: { grande: "Up to 10", resena: "First review", cita: "Safe · Clean · Spacious", huesped: "Airbnb guest", pastilla: "10 min from the border crossing", reserva: "Book on Airbnb:" },
};

const ESCENAS: Escena[] = [
  { tipo: "foto", fotos: ["fachada"], texto: "¿Vienes a Los Algodones?", mov: "zoom" },
  { tipo: "foto", fotos: ["sala1", "sala2"], texto: "Sala con aire acondicionado", mov: "der" },
  { tipo: "foto", fotos: ["comedor1", "comedor2"], texto: "Comedor para todos", mov: "izq" },
  { tipo: "foto", fotos: ["cocina1", "cocina2"], texto: "Cocina equipada", mov: "zoom" },
  { tipo: "foto", fotos: ["rec1a", "rec1b"], texto: "Recámara 1: cama queen", mov: "der" },
  { tipo: "foto", fotos: ["rec2a", "rec2b"], texto: "Recámara 2: dos camas matrimoniales", mov: "izq" },
  { tipo: "foto", fotos: ["bano"], texto: "Baño completo", mov: "zoom" },
  { tipo: "tarjeta", iconos: ["🛏️"], texto: "personas", fondo: P.terracota, tinta: P.arenaClara, grande: "Hasta 10" },
  { tipo: "tarjeta", iconos: ["❄️"], texto: "Aire en sala, comedor y recámaras", fondo: P.salvia, tinta: P.arenaClara, grande: null },
  { tipo: "tarjeta", iconos: ["🌿", "🔥", "🧺"], texto: "Patio, fogata y lavadora", fondo: P.arena, tinta: P.cafe, grande: null },
  { tipo: "tarjeta", iconos: ["📶", "💻"], texto: "Wifi y área de trabajo", fondo: P.salviaOscura, tinta: P.arenaClara, grande: null },
  { tipo: "tarjeta", iconos: ["🚗", "🐾"], texto: "Cochera, sin escalones, mascota bienvenida", fondo: P.terracota, tinta: P.arenaClara, grande: null },
  { tipo: "resena" },
  { tipo: "final" },
];

const Titulo: React.FC<{ texto: string; color: string; tam: number; desde: number }> = ({ texto, color, tam, desde }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${tam * 0.26}px` }}>
      {texto.split(" ").map((p, i) => {
        const s = spring({ frame: frame - desde - i * 3, fps, config: { damping: 20, mass: 1 } });
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: tam * 0.12 }}>
            <span style={{ display: "inline-block", fontFamily: TITULO, fontWeight: 700, fontSize: tam, lineHeight: 1.12, color, transform: `translateY(${(1 - s) * 110}%)` }}>{p}</span>
          </span>
        );
      })}
    </div>
  );
};

const Foto: React.FC<{ fotos: string[]; texto: string; mov: Mov; dur: number }> = ({ fotos, texto, mov, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mitad = dur / 2;
  const entrada = spring({ frame, fps, config: { damping: 22, mass: 1.1 } });
  const actual = fotos.length > 1 && frame > mitad ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${P.arenaClara} 0%, ${P.arena} 100%)` }}>
      <AbsoluteFill style={{ opacity: 0.35 }}>
        <Img src={staticFile(`casa/${fotos[actual]}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(40px) saturate(1.1)", transform: "scale(1.3)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(247,239,226,0.85) 0%, rgba(247,239,226,0.35) 40%, rgba(234,217,189,0.55) 100%)" }} />
      <div style={{ position: "absolute", left: 80, right: 150, top: 300, height: 190, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        <Titulo texto={texto} color={P.cafe} tam={texto.length > 30 ? 62 : 74} desde={6} />
      </div>
      <div style={{ position: "absolute", left: 470, top: 506, width: 80, height: 6, borderRadius: 3, background: P.terracota, transform: `scaleX(${entrada})` }} />
      <div style={{ position: "absolute", left: 80, top: 540, width: 920, height: 880, borderRadius: 36, overflow: "hidden", border: `10px solid ${P.arenaClara}`, boxShadow: "0 30px 60px rgba(62,42,30,0.35)", transform: `translateY(${(1 - entrada) * 60}px) scale(${0.94 + 0.06 * entrada})`, opacity: Math.min(1, entrada * 1.6) }}>
        {fotos.map((f, i) => {
          const desde = i === 0 ? 0 : mitad - 10;
          const local = (frame - desde) / (fotos.length > 1 ? mitad + 10 : dur);
          const o = fotos.length > 1 && i === 1 ? interpolate(frame, [mitad - 10, mitad + 8], [0, 1], clamp) : 1;
          const sentido = (mov === "izq" ? -1 : 1) * (i === 0 ? 1 : -1);
          const escala = mov === "zoom" ? 1.04 + 0.12 * Math.min(1, Math.max(0, local)) : 1.14;
          const x = mov === "zoom" ? 0 : sentido * interpolate(local, [0, 1], [-3.5, 3.5], clamp);
          return (
            <AbsoluteFill key={f} style={{ opacity: o }}>
              <Img src={staticFile(`casa/${f}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${escala}) translateX(${x}%)` }} />
            </AbsoluteFill>
          );
        })}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,200,140,0.10), rgba(192,96,58,0.06))", mixBlendMode: "soft-light" }} />
      </div>
    </AbsoluteFill>
  );
};

const Tarjeta: React.FC<{ iconos: string[]; texto: string; fondo: string; tinta: string; grande: string | null }> = ({ iconos, texto, fondo, tinta, grande }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = spring({ frame: frame - 4, fps, config: { damping: 14, mass: 0.9 } });
  return (
    <AbsoluteFill style={{ background: fondo }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.18) 0%, transparent 60%)" }} />
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${tinta === P.cafe ? "rgba(62,42,30,0.08)" : "rgba(255,255,255,0.08)"} 2px, transparent 2px)`, backgroundSize: "36px 36px" }} />
      <div style={{ position: "absolute", left: 80, right: 150, top: 520, display: "flex", justifyContent: "center", gap: 40 }}>
        {iconos.map((ic, i) => {
          const s = spring({ frame: frame - 2 - i * 7, fps, config: { damping: 11, mass: 0.7 } });
          return (
            <div key={i} style={{ width: 190, height: 190, borderRadius: "50%", background: "rgba(255,255,255,0.22)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 110, transform: `scale(${s}) rotate(${(1 - s) * -20}deg)` }}>
              {ic}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 80, right: 150, top: 800, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        {grande ? (
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 190, lineHeight: 1, color: tinta, transform: `scale(${0.6 + 0.4 * g})`, opacity: Math.min(1, g * 1.5) }}>{grande}</div>
        ) : null}
        <Titulo texto={texto} color={tinta} tam={grande ? 96 : texto.length > 30 ? 70 : 84} desde={grande ? 10 : 6} />
      </div>
    </AbsoluteFill>
  );
};

const Resena: React.FC<{ t: (typeof T)["es"] }> = ({ t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = spring({ frame, fps, config: { damping: 20, mass: 1 } });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${P.arena} 0%, #DCC6A2 100%)` }}>
      <div style={{ position: "absolute", left: 90, width: 900, top: 470, padding: "60px 50px", borderRadius: 40, background: P.arenaClara, boxShadow: "0 30px 60px rgba(62,42,30,0.28)", transform: `translateY(${(1 - c) * 80}px)`, opacity: Math.min(1, c * 1.5), display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <div style={{ display: "flex", gap: 14 }}>
          {[0, 1, 2, 3, 4].map((i) => {
            const s = spring({ frame: frame - 26 - i * 5, fps, config: { damping: 10, mass: 0.6 } });
            return <span key={i} style={{ fontSize: 96, color: P.terracota, transform: `scale(${s})`, display: "inline-block", lineHeight: 1 }}>★</span>;
          })}
        </div>
        <div style={{ fontFamily: TEXTO, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: P.salviaOscura, textTransform: "uppercase" }}>{t.resena}</div>
        <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 70, lineHeight: 1.15, color: P.cafe, textAlign: "center", opacity: interpolate(frame, [70, 90], [0, 1], clamp) }}>
          {t.cita}
        </div>
        <div style={{ fontFamily: TEXTO, fontWeight: 600, fontSize: 32, color: "rgba(62,42,30,0.6)", opacity: interpolate(frame, [85, 105], [0, 1], clamp) }}>{t.huesped}</div>
      </div>
    </AbsoluteFill>
  );
};

const Final: React.FC<{ dur: number; t: (typeof T)["es"] }> = ({ dur, t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, dur], [1.04, 1.16]);
  const pill = spring({ frame: frame - 6, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ background: P.cafe }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Img src={staticFile("casa/fachada.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(62,42,30,0.75) 0%, rgba(62,42,30,0.2) 40%, rgba(62,42,30,0.15) 60%, rgba(62,42,30,0.7) 100%)" }} />
      <div style={{ position: "absolute", left: 80, right: 150, top: 320, display: "flex", justifyContent: "center" }}>
        <div style={{ background: P.salvia, color: P.arenaClara, fontFamily: TEXTO, fontWeight: 800, fontSize: 40, padding: "14px 34px", borderRadius: 999, transform: `scale(${pill})` }}>{t.pastilla}</div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 140, top: 1000, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "40px 20px", borderRadius: 36, background: "rgba(247,239,226,0.94)", boxShadow: "0 24px 50px rgba(0,0,0,0.35)", opacity: interpolate(frame, [70, 90], [0, 1], clamp), transform: `translateY(${interpolate(frame, [70, 95], [40, 0], clamp)}px)` }}>
        <div style={{ fontFamily: TEXTO, fontWeight: 800, fontSize: 42, color: P.salviaOscura }}>{t.reserva}</div>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 80, lineHeight: 1.05, color: P.terracota, textAlign: "center" }}>Casa familiar Estrella</div>
      </div>
    </AbsoluteFill>
  );
};

export const CasaEstrella: React.FC = () => <Casa idioma="es" />;
export const CasaEstrellaEN: React.FC = () => <Casa idioma="en" />;

const Casa: React.FC<{ idioma: Idioma }> = ({ idioma }) => {
  const frame = useCurrentFrame();
  const D = idioma === "es" ? DURACION_CASA : DURACION_CASA_EN;
  const ini = INICIOS[idioma];
  const t = T[idioma];
  return (
    <AbsoluteFill style={{ background: P.arena }}>
      {ESCENAS.map((e, i) => {
        const desde = ini[i];
        const hasta = i + 1 < ini.length ? ini[i + 1] + CRUCE : D;
        const dur = hasta - desde;
        return (
          <Sequence key={i} from={desde} durationInFrames={dur}>
            <Fundido primera={i === 0}>
              {e.tipo === "foto" ? <Foto fotos={e.fotos} texto={idioma === "es" ? e.texto : TEXTO_EN[i]} mov={e.mov} dur={dur} /> : null}
              {e.tipo === "tarjeta" ? <Tarjeta iconos={e.iconos} texto={idioma === "es" ? e.texto : TEXTO_EN[i]} fondo={e.fondo} tinta={e.tinta} grande={e.grande ? t.grande : null} /> : null}
              {e.tipo === "resena" ? <Resena t={t} /> : null}
              {e.tipo === "final" ? <Final dur={dur} t={t} /> : null}
            </Fundido>
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(frame, [D - 20, D], [0, 1], clamp), pointerEvents: "none" }} />

      <Audio src={staticFile(VOZ[idioma])} />
      <Audio src={staticFile("musica-casa.mp3")} volume={(f) => 0.14 * interpolate(f, [0, 15, D - 45, D], [0, 1, 1, 0], clamp)} />
      {ini.slice(1).map((f) => (
        <Sequence key={f} from={f - 3} durationInFrames={30}>
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.12} />
        </Sequence>
      ))}
      <Sequence from={ini[12] + 26} durationInFrames={45}>
        <Audio src={staticFile("sfx/brillo.wav")} volume={0.25} />
      </Sequence>
    </AbsoluteFill>
  );
};

const Fundido: React.FC<{ primera: boolean; children: React.ReactNode }> = ({ primera, children }) => {
  const frame = useCurrentFrame();
  const o = primera ? 1 : interpolate(frame, [0, CRUCE], [0, 1], clamp);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
