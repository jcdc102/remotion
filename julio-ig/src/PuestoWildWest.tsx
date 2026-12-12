import { AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont as cargarRye } from "@remotion/google-fonts/Rye";
import { loadFont as cargarAnton } from "@remotion/google-fonts/Anton";
import { SANS } from "./comun";

// Promo del puesto de tostadas en el Wild West Los Algodones Vol. 1.0 (sáb 12 dic, 12:00 p.m. hora de Arizona).
// Voz en off: «Rafael» (voz de biblioteca de ElevenLabs, el clon de Julio ya no está en su plan).
// Fotos del puesto y la tostada, y el flyer del evento (Gobierno de Mexicali), enviados por Julio. Precios de Julio.
const { fontFamily: WEST } = cargarRye("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: ANTON } = cargarAnton("normal", { weights: ["400"], subsets: ["latin"] });

const K = { madera: "#2B1A10", cafe: "#5A3520", mostaza: "#F2B33D", crema: "#FFF1D6", rojo: "#C8372D", jamaica: "#9E1B4F" };
export const DURACION_PUESTO = 470;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const MENU: { cosa: string; precio: string; emoji: string }[] = [
  { cosa: "Tostadas", precio: "$30", emoji: "🌮" },
  { cosa: "Agua de jamaica", precio: "$25", emoji: "🌺" },
  { cosa: "Sodas 600 ml", precio: "$30", emoji: "🥤" },
  { cosa: "Sodas de bote", precio: "$25", emoji: "🥫" },
  { cosa: "Jugos", precio: "$10", emoji: "🧃" },
];
// Cada precio entra cuando la voz lo dice (tiempos por palabra de ElevenLabs + 0.3 s de entrada)
const MENU_EN = [195, 245, 297, 304, 311];

// Fondo de tablones de madera para las pantallas de texto
const Madera: React.FC = () => (
  <AbsoluteFill style={{ background: `repeating-linear-gradient(180deg, ${K.cafe} 0px, #4A2B18 118px, ${K.madera} 120px, ${K.cafe} 124px)` }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)" }} />
  </AbsoluteFill>
);

const Foto: React.FC<{ src: string; desde: number; hasta: number; pos: string }> = ({ src, desde, hasta, pos }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const s = interpolate(frame, [0, durationInFrames], [desde, hasta]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${s})`, filter: "saturate(1.15) contrast(1.05)" }} />
    </AbsoluteFill>
  );
};

const Titulo: React.FC<{ texto: string; tam: number; color: string; desde: number; borde: string }> = ({ texto, tam, color, desde, borde }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - desde, fps, config: { damping: 11, mass: 0.7 } });
  return (
    <div style={{ fontFamily: WEST, fontSize: tam, lineHeight: 1.05, color, textAlign: "center", transform: `scale(${0.4 + 0.6 * s}) rotate(${(1 - s) * -6}deg)`, opacity: Math.min(1, s * 1.5), WebkitTextStroke: `3px ${borde}`, textShadow: `0 6px 0 ${borde}, 0 10px 30px rgba(0,0,0,0.5)` }}>
      {texto}
    </div>
  );
};

const Destello: React.FC<{ en: number }> = ({ en }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [en - 3, en, en + 8], [0, 0.85, 0], clamp);
  return <AbsoluteFill style={{ background: "#FFF6E0", opacity: o, pointerEvents: "none" }} />;
};

export const PuestoWildWest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const D = DURACION_PUESTO;
  const cortes = [56, 137, 188, 356];
  return (
    <AbsoluteFill style={{ background: K.madera }}>
      {/* 1. Gancho: la tostada de cerca */}
      <Sequence from={0} durationInFrames={56}>
        <Foto src="puesto/tostada.jpg" desde={1.25} hasta={1.05} pos="50% 50%" />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,10,5,0.65) 0%, transparent 38%, transparent 70%, rgba(20,10,5,0.4) 100%)" }} />
        <div style={{ position: "absolute", left: 60, right: 60, top: 320 }}>
          <Titulo texto="¿Antojo de" tam={92} color={K.crema} desde={0} borde={K.madera} />
          <div style={{ height: 14 }} />
          <Titulo texto="tostadas?" tam={128} color={K.mostaza} desde={8} borde={K.madera} />
        </div>
      </Sequence>

      {/* 2. El evento: flyer */}
      <Sequence from={56} durationInFrames={81}>
        <Madera />
        <EventoFlyer />
      </Sequence>

      {/* 3. Ya está el puesto */}
      <Sequence from={137} durationInFrames={51}>
        <Foto src="puesto/puesto.jpg" desde={1.0} hasta={1.12} pos="55% 50%" />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,10,5,0.7) 0%, transparent 34%, transparent 72%, rgba(20,10,5,0.55) 100%)" }} />
        <div style={{ position: "absolute", left: 60, right: 60, top: 300 }}>
          <Titulo texto="¡Ya está" tam={104} color={K.crema} desde={2} borde={K.madera} />
          <div style={{ height: 10 }} />
          <Titulo texto="el puesto!" tam={120} color={K.mostaza} desde={10} borde={K.madera} />
        </div>
      </Sequence>

      {/* 4. Menú con precios */}
      <Sequence from={188} durationInFrames={168}>
        <Madera />
        <div style={{ position: "absolute", left: 70, right: 160, top: 300 }}>
          <Titulo texto="Menú" tam={120} color={K.mostaza} desde={0} borde={K.madera} />
        </div>
        <div style={{ position: "absolute", left: 70, right: 150, top: 500, display: "flex", flexDirection: "column", gap: 26 }}>
          {MENU.map((m, i) => {
            const s = spring({ frame: frame - MENU_EN[i], fps, config: { damping: 13, mass: 0.8 } });
            return (
              <div key={m.cosa} style={{ display: "flex", alignItems: "center", gap: 22, padding: "18px 26px", borderRadius: 18, background: i === 0 ? K.mostaza : "rgba(255,241,214,0.95)", boxShadow: "0 8px 0 rgba(0,0,0,0.35)", opacity: Math.min(1, s * 1.4), transform: `translateX(${(1 - s) * -380}px) rotate(${(1 - s) * -4}deg)` }}>
                <span style={{ fontSize: 58 }}>{m.emoji}</span>
                <span style={{ flex: 1, fontFamily: SANS, fontWeight: 600, fontSize: 44, color: K.madera }}>{m.cosa}</span>
                <span style={{ fontFamily: ANTON, fontSize: 66, color: i === 0 ? K.madera : K.rojo }}>{m.precio}</span>
              </div>
            );
          })}
        </div>
      </Sequence>

      {/* 5. Cierre */}
      <Sequence from={356} durationInFrames={114}>
        <Foto src="puesto/tostada.jpg" desde={1.05} hasta={1.15} pos="50% 50%" />
        <AbsoluteFill style={{ background: "rgba(30,14,6,0.55)" }} />
        <div style={{ position: "absolute", left: 60, right: 60, top: 380 }}>
          <Titulo texto="¡Te esperamos!" tam={104} color={K.mostaza} desde={0} borde={K.madera} />
          <div style={{ marginTop: 40, fontFamily: SANS, fontWeight: 600, fontSize: 44, lineHeight: 1.35, color: K.crema, textAlign: "center", opacity: interpolate(frame, [372, 386], [0, 1], clamp), textShadow: "0 3px 16px rgba(0,0,0,0.6)" }}>
            Wild West Los Algodones 🤠
            <br />
            Ven antes de que se acaben
          </div>
        </div>
      </Sequence>

      {cortes.map((c) => <Destello key={c} en={c} />)}

      <Audio src={staticFile("voz-puesto.mp3")} />
      <Audio src={staticFile("musica-algodones.mp3")} volume={(f) => 0.14 * interpolate(f, [0, 8, D - 40, D], [0.8, 1, 1, 0], clamp)} />
      <Audio src={staticFile("sfx/golpe.wav")} volume={0.5} />
      {cortes.map((c) => (
        <Sequence key={c} from={c - 4} durationInFrames={30}>
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} />
        </Sequence>
      ))}
      {MENU.map((m, i) => (
        <Sequence key={m.cosa} from={MENU_EN[i]} durationInFrames={20}>
          <Audio src={staticFile("sfx/pop.wav")} volume={0.4} />
        </Sequence>
      ))}
      <Sequence from={358} durationInFrames={40}>
        <Audio src={staticFile("sfx/ding.wav")} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};

const EventoFlyer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14, mass: 0.9 } });
  const fecha = spring({ frame: frame - 40, fps, config: { damping: 12 } });
  return (
    <>
      <div style={{ position: "absolute", left: 60, right: 60, top: 270 }}>
        <Titulo texto="Estamos en el" tam={70} color={K.crema} desde={0} borde={K.madera} />
      </div>
      <div style={{ position: "absolute", left: 150, top: 420, width: 780, transform: `translateY(${(1 - s) * 900}px) rotate(${-3 + (1 - s) * 10}deg)`, boxShadow: "0 24px 50px rgba(0,0,0,0.6)", borderRadius: 12, overflow: "hidden", border: `8px solid ${K.crema}` }}>
        <Img src={staticFile("puesto/flyer.jpg")} style={{ width: "100%", display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: 90, right: 160, top: 1345, display: "flex", justifyContent: "center", transform: `scale(${fecha})` }}>
        <div style={{ background: K.rojo, color: K.crema, fontFamily: ANTON, fontSize: 52, padding: "10px 30px", borderRadius: 14, boxShadow: "0 8px 0 rgba(0,0,0,0.35)", textAlign: "center" }}>
          HOY SÁB 12 DIC · 12 PM (AZ)
        </div>
      </div>
    </>
  );
};
