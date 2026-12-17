import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont as cargarTitulo } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as cargarTexto } from "@remotion/google-fonts/Inter";

// «¿Qué hace el contralor de un hotel?» (línea 🎓 Turismo). Vertical, voz de biblioteca «Rafael» (ElevenLabs),
// cortada en sus silencios reales; los tiempos de cada palabra salen de Whisper sobre public/voz-contralor.mp3.
// Fuentes en fuentes.md (USALI: AHLA/HFTP; origen 1926: Universidad de Sevilla; funciones: vacantes de contralor de hotel).
const { fontFamily: T } = cargarTitulo("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });
const { fontFamily: X } = cargarTexto("normal", { weights: ["500", "700", "800"], subsets: ["latin", "latin-ext"] });

export const DURACION_CONTRALOR = 1957;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.65, 0, 0.35, 1);

// Paleta «finanzas»: tinta, verde dinero, oro, papel de libro contable, noche.
const P = { tinta: "#0D1B2A", verde: "#16A36A", verdeClaro: "#7CF2B4", oro: "#F4B942", papel: "#F5F1E8", rojo: "#E5484D", noche: "#101A3D", blanco: "#FFFFFF" };

// Inicio de cada escena (fotogramas), de la voz cortada.
const E = [0, 124, 378, 584, 819, 939, 1118, 1270, 1535, 1791, DURACION_CONTRALOR];
const SECCIONES = [
  { n: "Gancho", de: 0, a: 124 },
  { n: "Qué es", de: 124, a: 378 },
  { n: "Funciones", de: 378, a: 1535 },
  { n: "Resumen", de: 1535, a: 1791 },
  { n: "Tú", de: 1791, a: DURACION_CONTRALOR },
];

// Texto que sube desde una máscara, palabra por palabra, en el fotograma en que la voz lo dice.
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
                lineHeight: 1.08,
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

// Fondos distintos por escena.
const Fondo: React.FC<{ tipo: "papel" | "tinta" | "verde" | "noche" | "oro" }> = ({ tipo }) => {
  const frame = useCurrentFrame();
  if (tipo === "papel" || tipo === "oro") {
    const base = tipo === "papel" ? P.papel : "#FFE7AE";
    return (
      <AbsoluteFill style={{ background: base }}>
        <AbsoluteFill
          style={{
            backgroundImage: "linear-gradient(rgba(13,27,42,0.07) 2px, transparent 2px)",
            backgroundSize: "100% 64px",
            backgroundPosition: `0 ${frame * 0.6}px`,
          }}
        />
        <div style={{ position: "absolute", left: 96, top: 0, bottom: 0, width: 3, background: "rgba(229,72,77,0.35)" }} />
      </AbsoluteFill>
    );
  }
  if (tipo === "noche") {
    return (
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 70% 20%, #2A3A7A 0%, ${P.noche} 55%, #060A1C 100%)` }}>
        {new Array(60).fill(0).map((_, i) => {
          const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
          const y = (Math.sin(i * 78.233) * 12345.678) % 1;
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / 18 + i));
          return <div key={i} style={{ position: "absolute", left: `${Math.abs(x) * 100}%`, top: `${Math.abs(y) * 100}%`, width: 4, height: 4, borderRadius: 2, background: "#fff", opacity: tw * 0.8 }} />;
        })}
      </AbsoluteFill>
    );
  }
  const color = tipo === "verde" ? P.verde : P.tinta;
  return (
    <AbsoluteFill style={{ background: color }}>
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.10) 2px, transparent 2px)",
          backgroundSize: "48px 48px",
          backgroundPosition: `${frame * 0.4}px ${frame * 0.2}px`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.35) 100%)" }} />
    </AbsoluteFill>
  );
};

// Entrada de escena: barrido diagonal + destello.
const Escena: React.FC<{ dur: number; tipo: "papel" | "tinta" | "verde" | "noche" | "oro"; children: React.ReactNode }> = ({ dur, tipo, children }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: suave });
  const salida = interpolate(frame, [dur - 6, dur], [1, 0.96], clamp);
  const flash = interpolate(frame, [0, 3, 10], [0, 0.5, 0], clamp);
  return (
    <AbsoluteFill style={{ clipPath: `polygon(0 0, ${k * 140}% 0, ${k * 140 - 40}% 100%, 0 100%)` }}>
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

const Pastilla: React.FC<{ t: string; desde: number; fondo: string; color: string }> = ({ t, desde, fondo, color }) => {
  const p = usePop(desde);
  return (
    <div style={{ marginTop: 28, padding: "16px 34px", borderRadius: 999, background: fondo, color, fontFamily: X, fontWeight: 800, fontSize: 40, transform: `scale(${p})`, opacity: p }}>{t}</div>
  );
};

const Fuente: React.FC<{ t: string; color: string }> = ({ t, color }) => (
  <div style={{ position: "absolute", left: 80, right: 150, top: 1370, textAlign: "center", fontFamily: X, fontWeight: 500, fontSize: 26, color, opacity: 0.75 }}>{t}</div>
);

// ---------- Escenas ----------
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const sacude = interpolate(frame, [0, 4, 8, 12], [0, 14, -10, 0], clamp);
  const hotel = usePop(0, 8);
  return (
    <>
      <Zona top={300}>
        <div style={{ transform: `translateX(${sacude}px)` }}>
          <Texto t="¿Quién cuida cada PESO de un hotel?" tiempos={[0, 21, 28, 40, 50, 91, 95, 99]} tam={112} color={P.tinta} clave={["PESO"]} colorClave={P.verde} fuente={T} />
        </div>
      </Zona>
      <div style={{ position: "absolute", left: 300, top: 840, fontSize: 300, transform: `scale(${hotel})` }}>🏨</div>
      {/* Monedas que entran y salen */}
      {new Array(6).fill(0).map((_, i) => {
        const entra = i % 2 === 0;
        const t0 = (entra ? 62 : 80) + i * 4;
        const k = interpolate(frame, [t0, t0 + 26], [0, 1], { ...clamp, easing: suave });
        const x = entra ? interpolate(k, [0, 1], [-120, 380]) : interpolate(k, [0, 1], [560, 1000]);
        const y = 900 + i * 50 + Math.sin(k * Math.PI) * -120;
        return <div key={i} style={{ position: "absolute", left: x, top: y, fontSize: 90, opacity: k > 0 && k < 1 ? 1 : 0 }}>{entra ? "💵" : "🪙"}</div>;
      })}
      <div style={{ position: "absolute", left: 80, right: 150, top: 1290, display: "flex", justifyContent: "space-between", fontFamily: X, fontWeight: 800, fontSize: 40 }}>
        <span style={{ color: P.verde, opacity: interpolate(frame, [68, 76], [0, 1], clamp) }}>ENTRA ➜</span>
        <span style={{ color: P.rojo, opacity: interpolate(frame, [83, 91], [0, 1], clamp) }}>➜ SALE</span>
      </div>
    </>
  );
};

const Definicion: React.FC = () => {
  const frame = useCurrentFrame();
  const o = 124;
  const nodo = (txt: string, emoji: string, desde: number, color: string) => {
    const p = usePop(desde - o);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 34px", borderRadius: 28, background: color, transform: `scale(${p})`, opacity: p }}>
        <span style={{ fontSize: 56 }}>{emoji}</span>
        <span style={{ fontFamily: X, fontWeight: 800, fontSize: 44, color: P.tinta }}>{txt}</span>
      </div>
    );
  };
  const linea = (desde: number) => <div style={{ width: 6, height: interpolate(frame, [desde - o, desde - o + 10], [0, 50], clamp), background: P.oro }} />;
  return (
    <>
      <Zona top={290}>
        <Texto t="EL CONTRALOR" tiempos={[131 - o, 134 - o]} tam={130} color={P.blanco} clave={["CONTRALOR"]} colorClave={P.oro} fuente={T} />
        <div style={{ height: 20 }} />
        <Texto t="responsable de las finanzas del hotel" tiempos={[162 - o, 181 - o, 185 - o, 190 - o, 202 - o, 209 - o]} tam={56} color={P.blanco} clave={["finanzas"]} colorClave={P.verdeClaro} fuente={X} />
      </Zona>
      <div style={{ position: "absolute", left: 80, right: 150, top: 800, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {nodo("Dirección y dueños", "🏛️", 320, P.oro)}
        {linea(325)}
        {nodo("Contralor", "🧮", 232, P.verdeClaro)}
        {linea(259)}
        {nodo("Contabilidad", "📒", 259, P.papel)}
      </div>
      <div
        style={{
          position: "absolute",
          left: 80,
          right: 150,
          top: 1330,
          textAlign: "center",
          fontFamily: X,
          fontWeight: 700,
          fontSize: 36,
          color: P.blanco,
          opacity: interpolate(frame, [292 - o, 302 - o], [0, 1], clamp),
        }}
      >
        ⬆️ le rinde cuentas · ⬇️ la dirige
      </div>
    </>
  );
};

const Planea: React.FC = () => {
  const frame = useCurrentFrame();
  const o = 378;
  const plan = [60, 72, 66, 80, 74, 88];
  const real = [56, 76, 60, 84, 70, 92];
  const meses = ["E", "F", "M", "A", "M", "J"];
  return (
    <>
      <Zona top={290}>
        <Texto t="1. PLANEA el dinero" tiempos={[379 - o, 379 - o, 407 - o, 417 - o]} tam={104} color={P.blanco} clave={["PLANEA"]} colorClave={P.oro} fuente={T} />
        <Pastilla t="📅 Presupuesto del año" desde={457 - o} fondo={P.oro} color={P.tinta} />
      </Zona>
      <div style={{ position: "absolute", left: 110, width: 720, top: 760, height: 440, display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderBottom: `5px solid ${P.blanco}` }}>
        {plan.map((v, i) => {
          const kp = interpolate(frame, [460 - o + i * 5, 480 - o + i * 5], [0, 1], { ...clamp, easing: suave });
          const kr = interpolate(frame, [512 - o + i * 6, 532 - o + i * 6], [0, 1], { ...clamp, easing: suave });
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 400 }}>
                <div style={{ width: 40, height: v * 4 * kp, borderRadius: "10px 10px 0 0", border: `4px dashed ${P.oro}`, background: "rgba(244,185,66,0.2)" }} />
                <div style={{ width: 40, height: real[i] * 4 * kr, borderRadius: "10px 10px 0 0", background: P.blanco }} />
              </div>
              <div style={{ fontFamily: X, fontWeight: 800, fontSize: 32, color: P.blanco, marginTop: 10, position: "absolute", top: 450 }}>{meses[i]}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 80, right: 150, top: 1290, display: "flex", justifyContent: "center", gap: 40, fontFamily: X, fontWeight: 800, fontSize: 36 }}>
        <span style={{ color: P.oro, opacity: interpolate(frame, [550 - o, 558 - o], [0, 1], clamp) }}>▭ Planeado</span>
        <span style={{ color: P.blanco, opacity: interpolate(frame, [532 - o, 540 - o], [0, 1], clamp) }}>■ Real</span>
      </div>
    </>
  );
};

const Controla: React.FC = () => {
  const frame = useCurrentFrame();
  const o = 584;
  const items = [
    { e: "🛒", t: "Compras", f: 672 },
    { e: "📦", t: "Inventarios", f: 696 },
    { e: "💵", t: "Efectivo", f: 742 },
  ];
  const check = usePop(776 - o, 9);
  return (
    <>
      <Zona top={290}>
        <Texto t="2. CONTROLA los costos" tiempos={[587 - o, 587 - o, 620 - o, 628 - o, 634 - o]} tam={104} color={P.tinta} clave={["CONTROLA"]} colorClave={P.verde} fuente={T} />
      </Zona>
      <div style={{ position: "absolute", left: 110, width: 700, top: 700, display: "flex", flexDirection: "column", gap: 34 }}>
        {items.map((it) => {
          const p = interpolate(frame, [it.f - o, it.f - o + 14], [0, 1], { ...clamp, easing: suave });
          const ok = interpolate(frame, [776 - o, 786 - o], [0, 1], clamp);
          return (
            <div
              key={it.t}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 26,
                padding: "26px 34px",
                borderRadius: 30,
                background: P.blanco,
                boxShadow: "0 14px 0 rgba(13,27,42,0.12)",
                transform: `translateX(${(1 - p) * -900}px)`,
              }}
            >
              <span style={{ fontSize: 76 }}>{it.e}</span>
              <span style={{ fontFamily: X, fontWeight: 800, fontSize: 56, color: P.tinta, flex: 1 }}>{it.t}</span>
              <span style={{ fontSize: 60, opacity: ok, transform: `scale(${ok})` }}>✅</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 80, right: 150, top: 1260, textAlign: "center", transform: `scale(${check})`, fontFamily: T, fontSize: 64, color: P.verde }}>
        🔒 ¡que nada se pierda!
      </div>
    </>
  );
};

const Pregunta: React.FC = () => {
  const frame = useCurrentFrame();
  const o = 819;
  return (
    <>
      <Emoji e="🌙" desde={0} tam={240} style={{ left: 330, top: 760 }} />
      {["Z", "z", "z"].map((z, i) => {
        const k = ((frame + i * 14) % 42) / 42;
        return (
          <div key={i} style={{ position: "absolute", left: 560 + k * 90, top: 820 - k * 160, fontFamily: T, fontSize: 70 - i * 12, color: P.blanco, opacity: Math.sin(k * Math.PI) * interpolate(frame, [893 - o, 903 - o], [0, 1], clamp) }}>
            {z}
          </div>
        );
      })}
      <Zona top={330}>
        <Texto
          t="Pero una parte pasa mientras todos DUERMEN…"
          tiempos={[820 - o, 833 - o, 838 - o, 874 - o, 884 - o, 893 - o, 909 - o]}
          tam={96}
          color={P.blanco}
          clave={["DUERMEN"]}
          colorClave={P.oro}
          fuente={T}
        />
      </Zona>
    </>
  );
};

const Auditoria: React.FC = () => {
  const frame = useCurrentFrame();
  const o = 939;
  const reloj = usePop(0, 10);
  const giro = frame * 6;
  const pasos = [
    { t: "Revisa las cuentas", f: 1037 },
    { t: "Cierra el día", f: 1062 },
  ];
  return (
    <>
      <Zona top={290}>
        <Texto t="AUDITORÍA NOCTURNA" tiempos={[967 - o, 982 - o]} tam={110} color={P.blanco} clave={["NOCTURNA"]} colorClave={P.oro} fuente={T} />
        <Pastilla t="Cada noche" desde={1013 - o} fondo={P.oro} color={P.tinta} />
      </Zona>
      <div style={{ position: "absolute", left: 330, top: 680, width: 260, height: 260, borderRadius: 130, background: P.papel, border: `10px solid ${P.oro}`, transform: `scale(${reloj})` }}>
        <div style={{ position: "absolute", left: 125, top: 40, width: 10, height: 95, borderRadius: 5, background: P.tinta, transformOrigin: "50% 100%", transform: `rotate(${giro}deg)` }} />
        <div style={{ position: "absolute", left: 126, top: 70, width: 8, height: 65, borderRadius: 4, background: P.rojo, transformOrigin: "50% 100%", transform: `rotate(${giro / 12}deg)` }} />
        <div style={{ position: "absolute", left: 118, top: 118, width: 24, height: 24, borderRadius: 12, background: P.tinta }} />
      </div>
      <div style={{ position: "absolute", left: 110, width: 700, top: 1010, display: "flex", flexDirection: "column", gap: 24 }}>
        {pasos.map((p) => {
          const k = interpolate(frame, [p.f - o, p.f - o + 12], [0, 1], { ...clamp, easing: suave });
          return (
            <div key={p.t} style={{ display: "flex", alignItems: "center", gap: 22, padding: "20px 30px", borderRadius: 24, background: "rgba(255,255,255,0.12)", border: "3px solid rgba(255,255,255,0.3)", opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
              <span style={{ fontSize: 50 }}>✅</span>
              <span style={{ fontFamily: X, fontWeight: 800, fontSize: 48, color: P.blanco }}>{p.t}</span>
            </div>
          );
        })}
      </div>
    </>
  );
};

const ACargo: React.FC = () => {
  const o = 1118;
  const tarjetas = [
    { e: "📤", t: "Cuentas por pagar", f: 1161, c: P.rojo },
    { e: "📥", t: "Cuentas por cobrar", f: 1201, c: P.verdeClaro },
    { e: "👥", t: "Nómina", f: 1243, c: P.oro },
  ];
  return (
    <>
      <Zona top={290}>
        <Texto t="También tiene A SU CARGO" tiempos={[1121 - o, 1133 - o, 1141 - o, 1144 - o, 1147 - o]} tam={96} color={P.blanco} clave={["A", "SU", "CARGO"]} colorClave={P.oro} fuente={T} />
      </Zona>
      <div style={{ position: "absolute", left: 110, width: 700, top: 660, display: "flex", flexDirection: "column", gap: 34 }}>
        {tarjetas.map((t) => (
          <Tarjeta key={t.t} {...t} o={o} />
        ))}
      </div>
    </>
  );
};

const Tarjeta: React.FC<{ e: string; t: string; f: number; c: string; o: number }> = ({ e, t, f, c, o }) => {
  const p = usePop(f - o, 11);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "28px 34px", borderRadius: 30, background: P.blanco, borderLeft: `18px solid ${c}`, transform: `scale(${p})`, opacity: p }}>
      <span style={{ fontSize: 76 }}>{e}</span>
      <span style={{ fontFamily: X, fontWeight: 800, fontSize: 46, color: P.tinta }}>{t}</span>
    </div>
  );
};

const Usali: React.FC = () => {
  const frame = useCurrentFrame();
  const o = 1270;
  const doc = usePop(1318 - o, 11);
  const sello = usePop(1357 - o, 8);
  const lineas = [0, 1, 2, 3, 4];
  return (
    <>
      <Zona top={290}>
        <Texto t="Cada mes: estados financieros" tiempos={[1280 - o, 1287 - o, 1318 - o, 1327 - o]} tam={72} color={P.tinta} clave={["financieros"]} colorClave={P.verde} fuente={T} />
      </Zona>
      <div style={{ position: "absolute", left: 190, top: 600, width: 540, height: 520, borderRadius: 26, background: P.blanco, boxShadow: "0 24px 0 rgba(13,27,42,0.15)", transform: `scale(${doc}) rotate(${(1 - doc) * 8 - 2}deg)`, padding: 44 }}>
        <div style={{ fontFamily: X, fontWeight: 800, fontSize: 38, color: P.tinta }}>📊 Estado de resultados</div>
        {lineas.map((i) => {
          const k = interpolate(frame, [1330 - o + i * 5, 1345 - o + i * 5], [0, 1], { ...clamp, easing: suave });
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", marginTop: 34 }}>
              <div style={{ width: 240 * k, height: 18, borderRadius: 9, background: "rgba(13,27,42,0.18)" }} />
              <div style={{ width: 90 * k, height: 18, borderRadius: 9, background: i === 4 ? P.verde : "rgba(13,27,42,0.35)" }} />
            </div>
          );
        })}
        <div
          style={{
            position: "absolute",
            right: -70,
            bottom: 40,
            padding: "18px 34px",
            borderRadius: 22,
            border: `8px solid ${P.rojo}`,
            color: P.rojo,
            fontFamily: T,
            fontSize: 92,
            background: "rgba(255,255,255,0.9)",
            transform: `scale(${interpolate(sello, [0, 1], [2.4, 1])}) rotate(-10deg)`,
            opacity: sello,
          }}
        >
          USALI
        </div>
      </div>
      <div style={{ position: "absolute", left: 80, right: 150, top: 1160, textAlign: "center" }}>
        <Texto t="Sistema uniforme de cuentas de la hotelería" tiempos={[1384 - o, 1394 - o, 1413 - o, 1416 - o, 1428 - o, 1431 - o, 1434 - o]} tam={44} color={P.tinta} clave={["uniforme"]} colorClave={P.rojo} fuente={X} />
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Pastilla t="Nació en 1926" desde={1466 - o} fondo={P.tinta} color={P.oro} />
        </div>
      </div>
      <Fuente t="Fuentes: USALI (AHLA y HFTP) · Universidad de Sevilla" color={P.tinta} />
    </>
  );
};

const Resumen: React.FC = () => {
  const frame = useCurrentFrame();
  const o = 1535;
  const verbos = [
    { t: "PLANEA", e: "📅", f: 1588 },
    { t: "CONTROLA", e: "🔒", f: 1615 },
    { t: "REPORTA", e: "📊", f: 1639 },
  ];
  return (
    <>
      <Zona top={290}>
        <Texto t="En resumen, el contralor…" tiempos={[1537 - o, 1546 - o, 1571 - o, 1574 - o]} tam={70} color={P.blanco} clave={["contralor…"]} colorClave={P.oro} fuente={T} />
      </Zona>
      <div style={{ position: "absolute", left: 110, width: 700, top: 480, display: "flex", flexDirection: "column", gap: 26 }}>
        {verbos.map((v) => {
          const p = interpolate(frame, [v.f - o, v.f - o + 12], [0, 1], { ...clamp, easing: suave });
          return (
            <div key={v.t} style={{ display: "flex", alignItems: "center", gap: 26, transform: `translateX(${(1 - p) * 120}px)`, opacity: p }}>
              <span style={{ fontSize: 96 }}>{v.e}</span>
              <span style={{ fontFamily: T, fontSize: 112, color: P.blanco }}>{v.t}</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 80, right: 150, top: 1060 }}>
        <Texto
          t="Sin él, el hotel no sabría si de verdad GANA dinero"
          tiempos={[1656 - o, 1677 - o, 1694 - o, 1697 - o, 1703 - o, 1712 - o, 1726 - o, 1732 - o, 1735 - o, 1753 - o, 1764 - o]}
          tam={58}
          color={P.blanco}
          clave={["GANA"]}
          colorClave={P.oro}
          fuente={X}
        />
      </div>
      <Emoji e="📈" desde={1753 - o} tam={130} style={{ left: 400, top: 1250 }} />
    </>
  );
};

const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const o = 1791;
  const flecha = Math.sin(frame / 6) * 14;
  return (
    <>
      <Emoji e="🏨" desde={0} tam={180} style={{ left: 370, top: 330 }} />
      <Zona top={590}>
        <Texto t="¿Te gustaría trabajar en esta área?" tiempos={[1795 - o, 1800 - o, 1810 - o, 1820 - o, 1828 - o, 1835 - o]} tam={92} color={P.blanco} clave={["área?"]} colorClave={P.verdeClaro} fuente={T} />
        <div style={{ marginTop: 40, opacity: interpolate(frame, [1856 - o, 1864 - o], [0, 1], clamp) }}>
          <div style={{ fontFamily: X, fontWeight: 800, fontSize: 52, color: P.oro }}>Cuéntame en los comentarios</div>
          <div style={{ fontSize: 90, marginTop: 20, transform: `translateY(${flecha}px)` }}>👇</div>
        </div>
      </Zona>
    </>
  );
};

const Encabezado: React.FC = () => {
  const frame = useCurrentFrame();
  const oscuro = [1, 2, 4, 5, 6, 8, 9].includes(E.findIndex((e, i) => frame >= e && frame < E[i + 1]));
  const color = oscuro ? P.blanco : P.tinta;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 70 }}>
      <div style={{ display: "flex", gap: 10 }}>
        {SECCIONES.map((s) => {
          const k = interpolate(frame, [s.de, s.a], [0, 1], clamp);
          return (
            <div key={s.n} style={{ flex: s.a - s.de, height: 10, borderRadius: 5, background: oscuro ? "rgba(255,255,255,0.25)" : "rgba(13,27,42,0.15)", overflow: "hidden" }}>
              <div style={{ width: `${k * 100}%`, height: "100%", background: P.oro }} />
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 18, fontFamily: X, fontWeight: 700, fontSize: 30, color, opacity: 0.85 }}>@julio.chaidez1 · turismo</div>
    </div>
  );
};

export const Contralor: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const escenas: { c: React.ReactNode; tipo: "papel" | "tinta" | "verde" | "noche" | "oro" }[] = [
    { c: <Gancho />, tipo: "papel" },
    { c: <Definicion />, tipo: "tinta" },
    { c: <Planea />, tipo: "verde" },
    { c: <Controla />, tipo: "papel" },
    { c: <Pregunta />, tipo: "noche" },
    { c: <Auditoria />, tipo: "noche" },
    { c: <ACargo />, tipo: "tinta" },
    { c: <Usali />, tipo: "oro" },
    { c: <Resumen />, tipo: "verde" },
    { c: <Cierre />, tipo: "tinta" },
  ];
  // Pops: cuando aparece cada objeto o tarjeta.
  const pops = [62, 232, 259, 320, 457, 512, 672, 696, 742, 1013, 1161, 1201, 1243, 1318, 1588, 1615, 1639, 1466];
  const dings = [776, 1037, 1062, 1753];
  return (
    <AbsoluteFill style={{ background: P.tinta }}>
      {escenas.map((s, i) => (
        <Sequence key={i} from={E[i]} durationInFrames={E[i + 1] - E[i]}>
          <Escena dur={E[i + 1] - E[i]} tipo={s.tipo}>
            {s.c}
          </Escena>
        </Sequence>
      ))}
      <Encabezado />
      <Audio src={staticFile("voz-contralor.mp3")} />
      <Audio
        src={staticFile("musica-contralor.mp3")}
        volume={(f) => interpolate(f, [0, 15, durationInFrames - 45, durationInFrames], [0, 0.14, 0.14, 0], clamp)}
      />
      <Sequence from={0} durationInFrames={20}>
        <Audio src={staticFile("sfx/golpe.wav")} volume={0.3} />
      </Sequence>
      {E.slice(1, -1).map((f) => (
        <Sequence key={`w${f}`} from={f} durationInFrames={30}>
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.12} />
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
      <Sequence from={1357} durationInFrames={20}>
        <Audio src={staticFile("sfx/golpe.wav")} volume={0.22} />
      </Sequence>
    </AbsoluteFill>
  );
};
