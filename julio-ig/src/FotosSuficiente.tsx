import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Grano } from "./cine";
import { C, SANS, SERIF } from "./comun";

// Reel con fotos propias de Julio (Drive, dic 2026), sólo texto, 16 s.
// «Este año no tuve el viaje que planeé… pero tuve mañanas así, tardes así, una ciudad que ya se siente casa, cielos así y noches así. Y fue suficiente.»
// No se nombra el lugar: las fotos no lo indican.
const PASO = 60; // 2 s por foto
const CRUCE = 10;

const FOTOS: { foto: string; texto: string; origen: string }[] = [
  { foto: "ventana", texto: "Este año no tuve el viaje que planeé…", origen: "50% 55%" },
  { foto: "palmeras", texto: "pero tuve mañanas así,", origen: "50% 60%" },
  { foto: "sillas", texto: "tardes así,", origen: "12% 75%" },
  { foto: "ciudad", texto: "una ciudad que ya se siente casa,", origen: "30% 60%" },
  { foto: "atardecer", texto: "cielos así", origen: "60% 50%" },
  { foto: "luna", texto: "y noches así.", origen: "55% 45%" },
];
const FINAL = 150; // la luna se queda más tiempo para la frase final
export const DURACION_FOTOS = PASO * (FOTOS.length - 1) + FINAL;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const Palabras: React.FC<{ texto: string; desde: number; tam: number; cursiva: boolean; color: string }> = ({ texto, desde, tam, cursiva, color }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${tam * 0.26}px` }}>
      {texto.split(" ").map((p, i) => {
        const t = interpolate(frame, [desde + i * 4, desde + i * 4 + 12], [0, 1], clamp);
        return (
          <span key={i} style={{ fontFamily: SERIF, fontWeight: cursiva ? 600 : 700, fontStyle: cursiva ? "italic" : "normal", fontSize: tam, lineHeight: 1.2, color, opacity: t, filter: `blur(${(1 - t) * 8}px)`, transform: `translateY(${(1 - t) * 20}px)`, textShadow: "0 3px 24px rgba(0,0,0,0.55)" }}>
            {p}
          </span>
        );
      })}
    </div>
  );
};

const Foto: React.FC<{ foto: string; texto: string; origen: string; dur: number; primera: boolean }> = ({ foto, texto, origen, dur, primera }) => {
  const frame = useCurrentFrame();
  const opac = primera ? 1 : interpolate(frame, [0, CRUCE], [0, 1], clamp);
  const zoom = interpolate(frame, [0, dur + CRUCE], [primera ? 1.16 : 1.04, primera ? 1.06 : 1.13], { ...clamp, easing: suave });
  return (
    <AbsoluteFill style={{ opacity: opac }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: origen }}>
        <Img src={staticFile(`fotos/${foto}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: origen, filter: "contrast(1.05) saturate(1.08)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,90,0.14), rgba(58,31,74,0.12))", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 20% at 50% 27%, rgba(10,10,25,0.38) 0%, transparent 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 440 }}>
        <Palabras texto={texto} desde={primera ? 0 : 6} tam={66} cursiva={false} color={C.crema} />
      </div>
    </AbsoluteFill>
  );
};

export const FotosSuficiente: React.FC = () => {
  const frame = useCurrentFrame();
  const D = DURACION_FOTOS;
  const inicioFinal = PASO * (FOTOS.length - 1);
  const salida = interpolate(frame, [D - 18, D], [1, 0], clamp);
  const sub = interpolate(frame, [inicioFinal + 75, inicioFinal + 100], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: salida }}>
        {FOTOS.map((f, i) => {
          const dur = i === FOTOS.length - 1 ? FINAL : PASO + CRUCE;
          return (
            <Sequence key={f.foto} from={i * PASO} durationInFrames={dur}>
              <Foto foto={f.foto} texto={f.texto} origen={f.origen} dur={dur} primera={i === 0} />
            </Sequence>
          );
        })}
        <Sequence from={inicioFinal}>
          <div style={{ position: "absolute", left: 60, right: 60, top: 1180 }}>
            <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
              <div style={{ position: "relative" }}>
                <Palabras texto="Y fue suficiente." desde={50} tam={104} cursiva color="#FFC46B" />
                <div style={{ position: "absolute", left: 0, bottom: -6, height: 4, width: `${sub * 100}%`, borderRadius: 2, background: `linear-gradient(90deg, #FFD27A, ${C.coral})` }} />
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1370, textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 30, letterSpacing: 3, color: "rgba(255,244,230,0.85)", opacity: interpolate(frame - inicioFinal, [90, 110], [0, 1], clamp), textShadow: "0 2px 16px rgba(0,0,0,0.5)" }}>
            @julio.chaidez1
          </div>
        </Sequence>
      </AbsoluteFill>

      <Audio src={staticFile("musica-diciembre.mp3")} volume={(f) => 0.5 * interpolate(f, [0, 10, D - 40, D], [0.7, 1, 1, 0], clamp)} />
      <Audio src={staticFile("sfx/whoosh.wav")} volume={0.3} />
      <Sequence from={inicioFinal + 48} durationInFrames={45}>
        <Audio src={staticFile("sfx/brillo.wav")} volume={0.3} />
      </Sequence>
      <Grano />
    </AbsoluteFill>
  );
};
