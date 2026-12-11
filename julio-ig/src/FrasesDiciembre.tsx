import { AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { Grano } from "./cine";
import { C, SANS, SERIF } from "./comun";

// Dos frases de fin de año, sólo texto (sin voz: el plan de ElevenLabs ya no permite el clon), 14 s cada una.
// 1) «Este año aprendí que no todo lo que se va es pérdida… a veces es espacio.» — toma propia de Julio, tono dorado.
// 2) «Si esta Navidad te toca lejos de casa… recuerda que el mismo cielo nos cubre a todos.» — playa al anochecer (stock, sin lugar), tono azul con estrellas.
export const DURACION_FRASE_DIC = 420;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Bloque = { palabras: string[]; desde: number; paso: number; tam: number; cursiva: boolean; color: string; subrayado: boolean; margen: number };

const Linea: React.FC<{ b: Bloque; acento: string }> = ({ b, acento }) => {
  const frame = useCurrentFrame();
  const fin = b.desde + (b.palabras.length - 1) * b.paso + 14;
  const sub = interpolate(frame, [fin, fin + 25], [0, 1], clamp);
  return (
    <div style={{ position: "relative", alignSelf: "center", marginTop: b.margen }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${b.tam * 0.28}px` }}>
        {b.palabras.map((p, i) => {
          const t0 = b.desde + i * b.paso;
          const t = interpolate(frame, [t0 - 2, t0 + 14], [0, 1], clamp);
          return (
            <span key={i} style={{ fontFamily: SERIF, fontWeight: b.cursiva ? 600 : 700, fontStyle: b.cursiva ? "italic" : "normal", fontSize: b.tam, lineHeight: 1.2, color: b.color, opacity: t, filter: `blur(${(1 - t) * 10}px)`, transform: `translateY(${(1 - t) * 22}px)`, textShadow: "0 4px 30px rgba(10,8,30,0.6)" }}>
              {p}
            </span>
          );
        })}
      </div>
      {b.subrayado ? <div style={{ position: "absolute", left: 0, bottom: -6, height: 4, width: `${sub * 100}%`, borderRadius: 2, background: acento }} /> : null}
    </div>
  );
};

const Estrellas: React.FC = () => {
  const frame = useCurrentFrame();
  const puntos = Array.from({ length: 34 }, (_, i) => ({ x: ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 1000 + 40, y: ((Math.sin(i * 78.233) * 12345.678) % 1 + 1) % 1 * 360 + 30, r: 2 + (i % 3), fase: i * 0.7 }));
  const aparece = interpolate(frame, [150, 230], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: aparece }}>
      {puntos.map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: p.r * 2, height: p.r * 2, borderRadius: "50%", background: "#FFF8E8", boxShadow: "0 0 10px 3px rgba(255,248,232,0.6)", opacity: 0.45 + 0.55 * Math.abs(Math.sin(frame / 18 + p.fase)) }} />
      ))}
    </AbsoluteFill>
  );
};

const Frase: React.FC<{ clip: string; inicioClip: number; tono: string; velo: string; bloques: Bloque[]; acento: string; musica: string; volMusica: number; brillo: number; estrellas: boolean; top: number }> = ({ clip, inicioClip, tono, velo, bloques, acento, musica, volMusica, brillo, estrellas, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const D = DURACION_FRASE_DIC;
  // Gancho visual desde el fotograma 0: zoom de entrada que se asienta y luego sigue lento
  const zoom = interpolate(frame, [0, 30, D], [1.18, 1.06, 1.12], { ...clamp, easing: (t) => t });
  const entrada = interpolate(frame, [0, 10], [0.35, 1], clamp);
  const firma = spring({ frame: frame - 295, fps, config: { damping: 20, mass: 1.2 } });
  const salida = interpolate(frame, [D - 20, D], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: entrada * salida }}>
        <AbsoluteFill style={{ transform: `scale(${zoom})`, filter: "contrast(1.06) saturate(1.1)" }}>
          <Video src={staticFile(clip)} trimBefore={inicioClip} muted objectFit="cover" style={{ width: "100%", height: "100%" }} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: tono, mixBlendMode: "soft-light" }} />
        <AbsoluteFill style={{ background: velo }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,10,24,0.35) 0%, transparent 18%, transparent 75%, rgba(8,8,18,0.5) 100%)" }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.5) 100%)" }} />
        {estrellas ? <Estrellas /> : null}

        <div style={{ position: "absolute", left: 70, right: 70, top, display: "flex", flexDirection: "column", gap: 18 }}>
          {bloques.map((b, i) => <Linea key={i} b={b} acento={acento} />)}
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 30, letterSpacing: 3, color: "rgba(255,244,230,0.85)", opacity: firma, transform: `translateY(${(1 - firma) * 20}px)`, textShadow: "0 2px 16px rgba(0,0,0,0.5)" }}>
          @julio.chaidez1
        </div>
      </AbsoluteFill>

      <Audio src={staticFile(musica)} volume={(f) => volMusica * interpolate(f, [0, 15, D - 45, D], [0.6, 1, 1, 0], clamp)} />
      <Audio src={staticFile("sfx/olas.wav")} volume={(f) => 0.14 * interpolate(f, [0, 15, D - 30, D], [0, 1, 1, 0], clamp)} />
      <Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} />
      <Sequence from={brillo} durationInFrames={45}>
        <Audio src={staticFile("sfx/brillo.wav")} volume={0.3} />
      </Sequence>
      <Grano />
    </AbsoluteFill>
  );
};

export const FraseEspacio: React.FC = () => (
  <Frase
    clip="tomas/atardecer-julio.mp4"
    inicioClip={0}
    tono="linear-gradient(180deg, rgba(255,190,90,0.28), rgba(255,120,60,0.12))"
    velo="radial-gradient(ellipse 90% 26% at 50% 37%, rgba(40,18,10,0.34) 0%, transparent 100%)"
    acento={`linear-gradient(90deg, #FFD27A, ${C.naranja})`}
    musica="musica-reflexion-dar.mp3"
    volMusica={0.24}
    brillo={218}
    estrellas={false}
    top={440}
    bloques={[
      { palabras: ["Este", "año", "aprendí"], desde: 4, paso: 9, tam: 56, cursiva: false, color: C.crema, subrayado: false, margen: 0 },
      { palabras: ["que", "no", "todo", "lo", "que", "se", "va"], desde: 45, paso: 7, tam: 56, cursiva: false, color: C.crema, subrayado: false, margen: 0 },
      { palabras: ["es", "pérdida…"], desde: 105, paso: 12, tam: 64, cursiva: false, color: C.crema, subrayado: false, margen: 0 },
      { palabras: ["a", "veces"], desde: 175, paso: 10, tam: 64, cursiva: true, color: "#FFE3B0", subrayado: false, margen: 40 },
      { palabras: ["es", "espacio."], desde: 205, paso: 13, tam: 100, cursiva: true, color: "#FFC46B", subrayado: true, margen: 0 },
    ]}
  />
);

export const FraseMismoCielo: React.FC = () => (
  <Frase
    clip="tomas/playa.mp4"
    inicioClip={0}
    tono="linear-gradient(180deg, rgba(60,80,190,0.38), rgba(150,90,200,0.18))"
    velo="radial-gradient(ellipse 90% 28% at 50% 40%, rgba(8,14,40,0.4) 0%, transparent 100%)"
    acento={`linear-gradient(90deg, #BFD4FF, ${C.coral})`}
    musica="musica-diciembre.mp3"
    volMusica={0.2}
    brillo={198}
    estrellas
    top={460}
    bloques={[
      { palabras: ["Si", "esta", "Navidad"], desde: 4, paso: 9, tam: 58, cursiva: false, color: C.crema, subrayado: false, margen: 0 },
      { palabras: ["te", "toca", "lejos", "de", "casa…"], desde: 40, paso: 9, tam: 58, cursiva: false, color: C.crema, subrayado: false, margen: 0 },
      { palabras: ["recuerda", "que"], desde: 150, paso: 10, tam: 56, cursiva: true, color: "#DCE6FF", subrayado: false, margen: 44 },
      { palabras: ["el", "mismo", "cielo"], desde: 178, paso: 11, tam: 96, cursiva: true, color: "#FFFFFF", subrayado: true, margen: 0 },
      { palabras: ["nos", "cubre", "a", "todos."], desde: 240, paso: 10, tam: 60, cursiva: true, color: "#DCE6FF", subrayado: false, margen: 6 },
    ]}
  />
);
