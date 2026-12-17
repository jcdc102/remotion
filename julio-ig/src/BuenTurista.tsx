import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont as cargarTitulo } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as cargarTexto } from "@remotion/google-fonts/Sora";

// Campaña «Turista consciente», video 1: «¿Eres buen turista?» — 5 consejos de la guía oficial
// «Consejos para un viajero responsable» de ONU Turismo (Comité Mundial de Ética del Turismo, versión 2020).
// Voz de biblioteca «Rafael» (ElevenLabs) cortada en sus silencios; tiempos por palabra de Whisper.
const { fontFamily: T } = cargarTitulo("normal", { weights: ["800"], subsets: ["latin", "latin-ext"] });
const { fontFamily: X } = cargarTexto("normal", { weights: ["600", "700", "800"], subsets: ["latin", "latin-ext"] });

export const DURACION_BUEN_TURISTA = 1683;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.65, 0, 0.35, 1);

// Paleta «pasaporte»: azul pasaporte, crema de papel, coral, verde selva, mostaza.
const P = { azul: "#1F3A5F", crema: "#F4ECD8", coral: "#E76F51", verde: "#1E6F5C", mostaza: "#E9C46A", tinta: "#13202F", blanco: "#FFFFFF", rojo: "#D62839" };
type Tipo = "crema" | "azul" | "coral" | "verde" | "mostaza";

const E = [0, 121, 300, 476, 686, 936, 1128, 1425, 1523, DURACION_BUEN_TURISTA];
const SECCIONES = [
  { n: "Gancho", de: 0, a: 300 },
  { n: "1", de: 300, a: 476 },
  { n: "2", de: 476, a: 686 },
  { n: "3", de: 686, a: 936 },
  { n: "4", de: 936, a: 1128 },
  { n: "5", de: 1128, a: 1425 },
  { n: "Cierre", de: 1425, a: DURACION_BUEN_TURISTA },
];
const OSCURO: Tipo[] = ["azul", "verde", "coral"];

const Texto: React.FC<{ t: string; tiempos: number[]; tam: number; color: string; clave: string[]; colorClave: string; fuente: string }> = ({
  t,
  tiempos,
  tam,
  color,
  clave,
  colorClave,
  fuente,
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${tam * 0.04}px ${tam * 0.24}px` }}>
      {t.split(" ").map((p, i) => {
        const t0 = tiempos[Math.min(i, tiempos.length - 1)] + (i >= tiempos.length ? (i - tiempos.length + 1) * 3 : 0);
        const k = interpolate(frame, [t0, t0 + 12], [0, 1], { ...clamp, easing: suave });
        const limpia = p.replace(/[.,:;¿?¡!«»…]/g, "");
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: tam * 0.14, marginBottom: -tam * 0.14 }}>
            <span
              style={{
                display: "inline-block",
                fontFamily: fuente,
                fontWeight: 800,
                fontSize: tam,
                lineHeight: 1.06,
                color: clave.includes(limpia) ? colorClave : color,
                transform: `translateY(${(1 - k) * 115}%)`,
              }}
            >
              {p}
            </span>
          </span>
        );
      })}
    </div>
  );
};

const usePop = (desde: number, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - desde, fps, config: { damping, mass: 0.9 } });
};

// Fondo: color de la escena + líneas de mapa (meridianos) que se desplazan + avión punteado.
const Fondo: React.FC<{ tipo: Tipo }> = ({ tipo }) => {
  const frame = useCurrentFrame();
  const base = { crema: P.crema, azul: P.azul, coral: P.coral, verde: P.verde, mostaza: P.mostaza }[tipo];
  const linea = OSCURO.includes(tipo) ? "rgba(255,255,255,0.09)" : "rgba(19,32,47,0.08)";
  return (
    <AbsoluteFill style={{ background: base }}>
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-radial-gradient(circle at 50% 120%, transparent 0 78px, ${linea} 78px 81px)`,
          transform: `translateY(${Math.sin(frame / 60) * 20}px)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(90deg, ${linea} 3px, transparent 3px)`,
          backgroundSize: "120px 100%",
          backgroundPosition: `${frame * 0.5}px 0`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.25) 100%)" }} />
    </AbsoluteFill>
  );
};

const Escena: React.FC<{ dur: number; tipo: Tipo; children: React.ReactNode }> = ({ dur, tipo, children }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [0, 13], [0, 1], { ...clamp, easing: suave });
  const salida = interpolate(frame, [dur - 6, dur], [1, 0.96], clamp);
  const flash = interpolate(frame, [0, 3, 10], [0, 0.45, 0], clamp);
  return (
    <AbsoluteFill style={{ clipPath: `circle(${k * 150}% at 50% 50%)` }}>
      <Fondo tipo={tipo} />
      <AbsoluteFill style={{ transform: `scale(${salida})` }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

const Zona: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: "absolute", left: 80, right: 150, top, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>{children}</div>
);

const Emoji: React.FC<{ e: string; desde: number; tam: number; style: React.CSSProperties }> = ({ e, desde, tam, style }) => {
  const frame = useCurrentFrame();
  const p = usePop(desde, 9);
  const flota = Math.sin((frame - desde) / 14) * 8;
  return <div style={{ position: "absolute", fontSize: tam, transform: `translateY(${flota}px) scale(${p}) rotate(${(1 - p) * -25}deg)`, ...style }}>{e}</div>;
};

// Sello de pasaporte con el número del consejo: cae grande y se estampa.
const Sello: React.FC<{ n: string; desde: number; color: string }> = ({ n, desde, color }) => {
  const p = usePop(desde, 14);
  const s = interpolate(p, [0, 1], [2.6, 1]);
  return (
    <div
      style={{
        width: 190,
        height: 190,
        borderRadius: 95,
        border: `9px double ${color}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${s}) rotate(-12deg)`,
        opacity: Math.min(1, p * 1.4),
        marginBottom: 26,
      }}
    >
      <div style={{ textAlign: "center", color }}>
        <div style={{ fontFamily: T, fontSize: 104, lineHeight: 0.9 }}>{n}</div>
        <div style={{ fontFamily: X, fontWeight: 800, fontSize: 18, letterSpacing: 3 }}>CONSEJO</div>
      </div>
    </div>
  );
};

const Fila: React.FC<{ e: string; t: string; desde: number; fondo: string; color: string; extra: React.ReactNode }> = ({ e, t, desde, fondo, color, extra }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [desde, desde + 14], [0, 1], { ...clamp, easing: suave });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 24,
        padding: "22px 30px",
        borderRadius: 28,
        background: fondo,
        boxShadow: "0 12px 0 rgba(0,0,0,0.12)",
        transform: `translateX(${(1 - k) * -900}px)`,
      }}
    >
      <span style={{ fontSize: 66 }}>{e}</span>
      <span style={{ fontFamily: X, fontWeight: 800, fontSize: 44, color, flex: 1, textAlign: "left" }}>{t}</span>
      {extra}
    </div>
  );
};

const Fuente: React.FC<{ t: string; color: string }> = ({ t, color }) => (
  <div style={{ position: "absolute", left: 80, right: 150, top: 1380, textAlign: "center", fontFamily: X, fontWeight: 600, fontSize: 25, color, opacity: 0.8 }}>{t}</div>
);

// ---------- Escenas (los tiempos son fotogramas absolutos; o = inicio de la escena) ----------
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const sacude = interpolate(frame, [0, 4, 8, 12], [0, 14, -10, 0], clamp);
  return (
    <>
      <Zona top={310}>
        <div style={{ transform: `translateX(${sacude}px)` }}>
          <Texto t="¿Eres BUEN turista…" tiempos={[0, 17, 23]} tam={120} color={P.tinta} clave={["BUEN"]} colorClave={P.verde} fuente={T} />
        </div>
        <div style={{ height: 24 }} />
        <Texto t="…o solo eres turista?" tiempos={[39, 62, 77, 85]} tam={96} color={P.tinta} clave={["solo"]} colorClave={P.coral} fuente={T} />
      </Zona>
      <Emoji e="🧳" desde={8} tam={230} style={{ left: 200, top: 900 }} />
      <Emoji e="🤔" desde={62} tam={190} style={{ left: 520, top: 960 }} />
    </>
  );
};

const Guia: React.FC = () => {
  const o = 121;
  const frame = useCurrentFrame();
  return (
    <>
      <Zona top={300}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 34px", borderRadius: 999, background: P.crema, transform: `scale(${usePop(125 - o)})` }}>
          <span style={{ fontSize: 50 }}>🌐</span>
          <span style={{ fontFamily: X, fontWeight: 800, fontSize: 44, color: P.azul }}>ONU Turismo</span>
        </div>
        <div style={{ height: 34 }} />
        <Texto
          t="tiene una guía para viajar RESPONSABLE"
          tiempos={[147 - o, 155 - o, 161 - o, 169 - o, 176 - o, 201 - o]}
          tam={82}
          color={P.blanco}
          clave={["RESPONSABLE"]}
          colorClave={P.mostaza}
          fuente={T}
        />
      </Zona>
      <div style={{ position: "absolute", left: 80, right: 150, top: 900, display: "flex", justifyContent: "center", gap: 20 }}>
        {["🗣️", "📸", "🐢", "🧺", "♻️"].map((e, i) => {
          const p = usePop(251 - o + i * 4, 10);
          return (
            <div key={e} style={{ width: 140, height: 140, borderRadius: 70, background: P.crema, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70, transform: `scale(${p}) translateY(${Math.sin((frame + i * 9) / 12) * 6}px)` }}>
              {e}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 80, right: 150, top: 1090, textAlign: "center", fontFamily: T, fontSize: 92, color: P.mostaza, opacity: interpolate(frame, [251 - o, 262 - o], [0, 1], clamp) }}>5 consejos</div>
      <Fuente t="Fuente: ONU Turismo, «Consejos para un viajero responsable» (2020)" color={P.blanco} />
    </>
  );
};

const Uno: React.FC = () => {
  const o = 300;
  const burbujas = [
    { t: "¡Hola!", f: 418, x: 120, y: 980, c: P.coral },
    { t: "Obrigado", f: 431, x: 450, y: 1060, c: P.verde },
    { t: "Merci", f: 439, x: 200, y: 1190, c: P.azul },
    { t: "Thank you", f: 449, x: 480, y: 1230, c: P.mostaza },
  ];
  return (
    <>
      <Zona top={270}>
        <Sello n="1" desde={308 - o} color={P.coral} />
        <Texto t="Conoce sus COSTUMBRES" tiempos={[362 - o, 370 - o, 376 - o]} tam={84} color={P.tinta} clave={["COSTUMBRES"]} colorClave={P.coral} fuente={T} />
        <div style={{ height: 14 }} />
        <Texto t="y aprende unas palabras del idioma local" tiempos={[393 - o, 401 - o, 413 - o, 418 - o, 431 - o, 439 - o, 449 - o]} tam={48} color={P.tinta} clave={["palabras"]} colorClave={P.verde} fuente={X} />
      </Zona>
      {burbujas.map((b) => (
        <Burbuja key={b.t} {...b} o={o} />
      ))}
    </>
  );
};

const Burbuja: React.FC<{ t: string; f: number; x: number; y: number; c: string; o: number }> = ({ t, f, x, y, c, o }) => {
  const p = usePop(f - o, 9);
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "18px 32px", borderRadius: "34px 34px 34px 6px", background: c, color: P.blanco, fontFamily: X, fontWeight: 800, fontSize: 44, transform: `scale(${p})`, transformOrigin: "0% 100%" }}>{t}</div>
  );
};

const Dos: React.FC = () => {
  const o = 476;
  const frame = useCurrentFrame();
  const ok = usePop(581 - o, 9);
  return (
    <>
      <Zona top={270}>
        <Sello n="2" desde={476 - o + 4} color={P.crema} />
        <Texto t="Pide PERMISO antes de la foto" tiempos={[514 - o, 517 - o, 533 - o, 546 - o, 563 - o, 567 - o]} tam={80} color={P.blanco} clave={["PERMISO"]} colorClave={P.mostaza} fuente={T} />
      </Zona>
      <Emoji e="📸" desde={551 - o} tam={220} style={{ left: 170, top: 880 }} />
      <div style={{ position: "absolute", left: 470, top: 860, padding: "20px 34px", borderRadius: "34px 34px 6px 34px", background: P.crema, fontFamily: X, fontWeight: 800, fontSize: 46, color: P.tinta, transform: `scale(${usePop(567 - o, 10)})` }}>
        ¿Puedo? <span style={{ display: "inline-block", transform: `scale(${ok})` }}>✅</span>
      </div>
      <div style={{ position: "absolute", left: 80, right: 150, top: 1180, textAlign: "center", opacity: interpolate(frame, [600 - o, 612 - o], [0, 1], clamp) }}>
        <Texto t="Su privacidad = la tuya" tiempos={[600 - o, 604 - o, 622 - o, 655 - o]} tam={60} color={P.blanco} clave={["privacidad"]} colorClave={P.mostaza} fuente={X} />
      </div>
    </>
  );
};

const Tres: React.FC = () => {
  const o = 686;
  const frame = useCurrentFrame();
  const tache = interpolate(frame, [849 - o, 864 - o], [0, 1], { ...clamp, easing: suave });
  return (
    <>
      <Zona top={270}>
        <Sello n="3" desde={690 - o} color={P.mostaza} />
        <Texto t="Cuidado con las atracciones con ANIMALES" tiempos={[719 - o, 729 - o, 734 - o, 739 - o, 753 - o, 760 - o]} tam={70} color={P.blanco} clave={["ANIMALES"]} colorClave={P.mostaza} fuente={T} />
        <div style={{ marginTop: 26, padding: "14px 30px", borderRadius: 999, background: P.rojo, color: P.blanco, fontFamily: X, fontWeight: 800, fontSize: 40, transform: `scale(${usePop(797 - o)})` }}>⚠️ pueden esconder maltrato</div>
      </Zona>
      <div style={{ position: "absolute", left: 80, right: 150, top: 1000, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ position: "relative", display: "flex", gap: 30, fontSize: 120, opacity: interpolate(frame, [843 - o, 852 - o], [0, 1], clamp) }}>
          <span>🐢</span>
          <span>🦜</span>
          <span>🪸</span>
          <div style={{ position: "absolute", left: -20, top: "50%", height: 14, width: `${tache * 110}%`, background: P.rojo, borderRadius: 7, transform: "rotate(-8deg)" }} />
        </div>
        <div style={{ marginTop: 20, fontFamily: X, fontWeight: 800, fontSize: 40, color: P.blanco, opacity: interpolate(frame, [886 - o, 896 - o], [0, 1], clamp) }}>
          🚫 nada de especies en peligro
        </div>
      </div>
    </>
  );
};

const Cuatro: React.FC = () => {
  const o = 936;
  return (
    <>
      <Zona top={270}>
        <Sello n="4" desde={937 - o + 4} color={P.azul} />
        <Texto t="Compra LOCAL" tiempos={[972 - o, 978 - o]} tam={120} color={P.tinta} clave={["LOCAL"]} colorClave={P.azul} fuente={T} />
      </Zona>
      <div style={{ position: "absolute", left: 110, width: 700, top: 820, display: "flex", flexDirection: "column", gap: 30 }}>
        <Fila e="🧺" t="Precio justo a los artesanos" desde={1004 - o} fondo={P.crema} color={P.tinta} extra={null} />
        <Fila e="🧭" t="Guías de la zona" desde={1069 - o} fondo={P.crema} color={P.tinta} extra={null} />
      </div>
    </>
  );
};

const Cinco: React.FC = () => {
  const o = 1128;
  const frame = useCurrentFrame();
  const items = [
    { e: "🗑️", t: "Basura", f: 1183 },
    { e: "🥤", t: "Plástico de un solo uso", f: 1210 },
    { e: "💧", t: "Agua", f: 1262 },
    { e: "⚡", t: "Energía", f: 1283 },
  ];
  const despues = interpolate(frame, [1305 - o, 1318 - o], [0, 1], { ...clamp, easing: suave });
  return (
    <>
      <Zona top={270}>
        <Sello n="5" desde={1138 - o} color={P.mostaza} />
        <Texto t="REDUCE" tiempos={[1165 - o]} tam={120} color={P.blanco} clave={["REDUCE"]} colorClave={P.mostaza} fuente={T} />
      </Zona>
      <div style={{ position: "absolute", left: 110, width: 700, top: 760, display: "flex", flexDirection: "column", gap: 22, opacity: 1 - despues, transform: `translateY(${despues * -60}px)` }}>
        {items.map((it) => (
          <Fila key={it.t} e={it.e} t={it.t} desde={it.f - o} fondo={P.crema} color={P.tinta} extra={<span style={{ fontFamily: T, fontSize: 56, color: P.verde }}>↓</span>} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 80, right: 150, top: 820, display: "flex", flexDirection: "column", alignItems: "center", gap: 40, opacity: despues }}>
        <Texto t="Llévate FOTOS 📷" tiempos={[1329 - o, 1335 - o, 1340 - o]} tam={80} color={P.blanco} clave={["FOTOS"]} colorClave={P.mostaza} fuente={T} />
        <Texto t="deja solo una buena impresión ✨" tiempos={[1360 - o, 1366 - o, 1378 - o, 1385 - o, 1391 - o, 1396 - o]} tam={60} color={P.blanco} clave={["buena", "impresión"]} colorClave={P.mostaza} fuente={X} />
      </div>
    </>
  );
};

const Respeto: React.FC = () => {
  const o = 1425;
  return (
    <>
      <Zona top={380}>
        <Texto t="Viajar bien también es RESPETAR a quien vive ahí" tiempos={[1431 - o, 1441 - o, 1450 - o, 1463 - o, 1469 - o, 1484 - o, 1487 - o, 1492 - o, 1498 - o]} tam={96} color={P.tinta} clave={["RESPETAR"]} colorClave={P.coral} fuente={T} />
      </Zona>
      <Emoji e="🤝" desde={1469 - o} tam={240} style={{ left: 340, top: 1000 }} />
    </>
  );
};

const Cierre: React.FC = () => {
  const o = 1523;
  const frame = useCurrentFrame();
  const flecha = Math.sin(frame / 6) * 14;
  return (
    <>
      <Zona top={330}>
        <Texto t="¿Cuál de los 5 te cuesta más?" tiempos={[1528 - o, 1534 - o, 1537 - o, 1541 - o, 1549 - o, 1555 - o, 1563 - o]} tam={100} color={P.blanco} clave={["5", "más?"]} colorClave={P.mostaza} fuente={T} />
      </Zona>
      <div style={{ position: "absolute", left: 80, right: 150, top: 860, display: "flex", justifyContent: "center", gap: 16 }}>
        {["🗣️", "📸", "🐢", "🧺", "♻️"].map((e, i) => (
          <div key={e} style={{ width: 128, height: 128, borderRadius: 64, background: P.crema, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, transform: `scale(${usePop(1541 - o + i * 4, 10)})` }}>
            {e}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 80, right: 150, top: 1080, textAlign: "center", opacity: interpolate(frame, [1585 - o, 1594 - o], [0, 1], clamp) }}>
        <div style={{ fontFamily: X, fontWeight: 800, fontSize: 50, color: P.blanco }}>Cuéntame en los comentarios</div>
        <div style={{ fontSize: 90, marginTop: 14, transform: `translateY(${flecha}px)` }}>👇</div>
      </div>
    </>
  );
};

const Encabezado: React.FC = () => {
  const frame = useCurrentFrame();
  const i = E.findIndex((e, j) => frame >= e && frame < E[j + 1]);
  const oscuro = [1, 3, 4, 6, 8].includes(i);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 70 }}>
      <div style={{ display: "flex", gap: 10 }}>
        {SECCIONES.map((s) => {
          const k = interpolate(frame, [s.de, s.a], [0, 1], clamp);
          return (
            <div key={s.n} style={{ flex: s.a - s.de, height: 10, borderRadius: 5, background: oscuro ? "rgba(255,255,255,0.25)" : "rgba(19,32,47,0.15)", overflow: "hidden" }}>
              <div style={{ width: `${k * 100}%`, height: "100%", background: oscuro ? P.mostaza : P.coral }} />
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 18, fontFamily: X, fontWeight: 700, fontSize: 30, color: oscuro ? P.blanco : P.tinta, opacity: 0.85 }}>@julio.chaidez1 · turista consciente</div>
    </div>
  );
};

export const BuenTurista: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const escenas: { c: React.ReactNode; tipo: Tipo }[] = [
    { c: <Gancho />, tipo: "crema" },
    { c: <Guia />, tipo: "azul" },
    { c: <Uno />, tipo: "crema" },
    { c: <Dos />, tipo: "coral" },
    { c: <Tres />, tipo: "verde" },
    { c: <Cuatro />, tipo: "mostaza" },
    { c: <Cinco />, tipo: "azul" },
    { c: <Respeto />, tipo: "crema" },
    { c: <Cierre />, tipo: "coral" },
  ];
  const sellos = [308, 480, 690, 941, 1138];
  const pops = [125, 251, 418, 431, 439, 449, 551, 567, 797, 1004, 1069, 1183, 1210, 1262, 1283, 1329, 1541];
  const dings = [581, 1385, 1585];
  return (
    <AbsoluteFill style={{ background: P.azul }}>
      {escenas.map((s, i) => (
        <Sequence key={i} from={E[i]} durationInFrames={E[i + 1] - E[i]}>
          <Escena dur={E[i + 1] - E[i]} tipo={s.tipo}>
            {s.c}
          </Escena>
        </Sequence>
      ))}
      <Encabezado />
      <Audio src={staticFile("voz-buen-turista.mp3")} />
      <Audio src={staticFile("musica-buen-turista.mp3")} volume={(f) => interpolate(f, [0, 15, durationInFrames - 45, durationInFrames], [0, 0.14, 0.14, 0], clamp)} />
      <Sequence from={0} durationInFrames={20}>
        <Audio src={staticFile("sfx/golpe.wav")} volume={0.3} />
      </Sequence>
      {E.slice(1, -1).map((f) => (
        <Sequence key={`w${f}`} from={f} durationInFrames={30}>
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.12} />
        </Sequence>
      ))}
      {sellos.map((f) => (
        <Sequence key={`s${f}`} from={f + 6} durationInFrames={20}>
          <Audio src={staticFile("sfx/golpe.wav")} volume={0.22} />
        </Sequence>
      ))}
      {pops.map((f) => (
        <Sequence key={`p${f}`} from={f} durationInFrames={20}>
          <Audio src={staticFile("sfx/pop.wav")} volume={0.18} />
        </Sequence>
      ))}
      {dings.map((f) => (
        <Sequence key={`d${f}`} from={f} durationInFrames={30}>
          <Audio src={staticFile("sfx/ding.wav")} volume={0.14} />
        </Sequence>
      ))}
      <Sequence from={849} durationInFrames={20}>
        <Audio src={staticFile("sfx/tachar.wav")} volume={0.2} />
      </Sequence>
    </AbsoluteFill>
  );
};
