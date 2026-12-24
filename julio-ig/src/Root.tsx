import { CasaFaq, CasaFaqEN, DURACION_CASA_FAQ, DURACION_CASA_FAQ_EN } from "./CasaFaq";
import { BuenTurista, DURACION_BUEN_TURISTA } from "./BuenTurista";
import { Contralor, DURACION_CONTRALOR } from "./Contralor";
import { Composition } from "remotion";
import { VuelosBaratos, DURACION_VUELOS } from "./VuelosBaratos";
import { Turistificacion, DURACION_TURISTIFICACION } from "./Turistificacion";
import { TiposDeTurismo, DURACION_TIPOS } from "./TiposDeTurismo";
import { ReflexionDar, DURACION_REFLEXION_DAR } from "./ReflexionDar";
import { Diciembre, DURACION_DICIEMBRE } from "./Diciembre";
import { Algodones, DURACION_ALGODONES } from "./Algodones";
import { AtardecerFrase, DURACION_ATARDECER } from "./AtardecerFrase";
import { FotosSuficiente, DURACION_FOTOS } from "./FotosSuficiente";
import { PuestoWildWest, DURACION_PUESTO } from "./PuestoWildWest";
import { CasaEstrella, CasaEstrellaEN, DURACION_CASA, DURACION_CASA_EN } from "./CasaEstrella";
import { FraseEspacio, FraseMismoCielo, DURACION_FRASE_DIC } from "./FrasesDiciembre";
import { AtardecerGratis, DURACION_GRATIS } from "./AtardecerGratis";
import { AlgodonesMas } from "./AlgodonesMas";
import { DURACION_MAS_EN, DURACION_MAS_ES } from "./algodones-mas-tiempos";
import { AlgodonesParte2, DURACION_PARTE2 } from "./AlgodonesParte2";
import { PovTurismo, DURACION_POV } from "./PovTurismo";
import { ChineseNewYear, DURACION_CNY } from "./ChineseNewYear";
import { BrazilCarnival, DURACION_CARNAVAL } from "./BrazilCarnival";
import { HotelCPM, DURACION_HOTEL } from "./HotelCPM";
import { NavidadPV, DURACION_NAVIDAD } from "./NavidadPV";
import { RadarPromo, DURACION_RADAR } from "./RadarPromo";
import { HistoriaAlgodones, DURACION_HISTORIA_ALGODONES } from "./HistoriaAlgodones";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="VuelosBaratos" component={VuelosBaratos} durationInFrames={DURACION_VUELOS} fps={30} width={1080} height={1920} />
      <Composition
        id="Turistificacion"
        component={Turistificacion}
        durationInFrames={DURACION_TURISTIFICACION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition id="TiposDeTurismo" component={TiposDeTurismo} durationInFrames={DURACION_TIPOS} fps={30} width={1080} height={1920} />
      <Composition id="ReflexionDar" component={ReflexionDar} durationInFrames={DURACION_REFLEXION_DAR} fps={30} width={1080} height={1920} />
      <Composition id="Diciembre" component={Diciembre} durationInFrames={DURACION_DICIEMBRE} fps={30} width={1080} height={1920} />
      <Composition id="Algodones" component={Algodones} durationInFrames={DURACION_ALGODONES} fps={30} width={1080} height={1920} />
      <Composition id="HistoriaAlgodones" component={HistoriaAlgodones} durationInFrames={DURACION_HISTORIA_ALGODONES} fps={30} width={1080} height={1920} />
      <Composition id="RadarPromo" component={RadarPromo} durationInFrames={DURACION_RADAR} fps={30} width={1080} height={1920} defaultProps={{ horizontal: false }} />
      <Composition id="RadarPromoHorizontal" component={RadarPromo} durationInFrames={DURACION_RADAR} fps={30} width={1920} height={1080} defaultProps={{ horizontal: true }} />
      <Composition id="AtardecerFrase" component={AtardecerFrase} durationInFrames={DURACION_ATARDECER} fps={30} width={1080} height={1920} />
      <Composition id="AtardecerGratis" component={AtardecerGratis} durationInFrames={DURACION_GRATIS} fps={30} width={1080} height={1920} />
      <Composition id="AlgodonesMasEs" component={AlgodonesMas} durationInFrames={DURACION_MAS_ES} fps={30} width={1080} height={1920} defaultProps={{ idioma: "es" as const }} />
      <Composition id="AlgodonesMasEn" component={AlgodonesMas} durationInFrames={DURACION_MAS_EN} fps={30} width={1080} height={1920} defaultProps={{ idioma: "en" as const }} />
      <Composition id="AlgodonesParte2" component={AlgodonesParte2} durationInFrames={DURACION_PARTE2} fps={30} width={1080} height={1920} />
      <Composition id="PovTurismo" component={PovTurismo} durationInFrames={DURACION_POV} fps={30} width={1080} height={1920} />
      <Composition id="ChineseNewYear" component={ChineseNewYear} durationInFrames={DURACION_CNY} fps={30} width={1920} height={1080} />
      <Composition id="BrazilCarnival" component={BrazilCarnival} durationInFrames={DURACION_CARNAVAL} fps={30} width={1920} height={1080} />
      <Composition id="HotelCPM" component={HotelCPM} durationInFrames={DURACION_HOTEL} fps={30} width={1920} height={1080} />
      <Composition id="NavidadPV" component={NavidadPV} durationInFrames={DURACION_NAVIDAD} fps={30} width={1080} height={1920} />
      <Composition id="FraseEspacio" component={FraseEspacio} durationInFrames={DURACION_FRASE_DIC} fps={30} width={1080} height={1920} />
      <Composition id="FraseMismoCielo" component={FraseMismoCielo} durationInFrames={DURACION_FRASE_DIC} fps={30} width={1080} height={1920} />
      <Composition id="FotosSuficiente" component={FotosSuficiente} durationInFrames={DURACION_FOTOS} fps={30} width={1080} height={1920} />
      <Composition id="PuestoWildWest" component={PuestoWildWest} durationInFrames={DURACION_PUESTO} fps={30} width={1080} height={1920} />
      <Composition id="CasaEstrella" component={CasaEstrella} durationInFrames={DURACION_CASA} fps={30} width={1080} height={1920} />
      <Composition id="CasaEstrellaEN" component={CasaEstrellaEN} durationInFrames={DURACION_CASA_EN} fps={30} width={1080} height={1920} />
      <Composition id="Contralor" component={Contralor} durationInFrames={DURACION_CONTRALOR} fps={30} width={1080} height={1920} />
      <Composition id="BuenTurista" component={BuenTurista} durationInFrames={DURACION_BUEN_TURISTA} fps={30} width={1080} height={1920} />
      <Composition id="CasaFaq" component={CasaFaq} durationInFrames={DURACION_CASA_FAQ} fps={30} width={1080} height={1920} />
      <Composition id="CasaFaqEN" component={CasaFaqEN} durationInFrames={DURACION_CASA_FAQ_EN} fps={30} width={1080} height={1920} />
    </>
  );
};
