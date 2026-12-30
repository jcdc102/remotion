import {Composition} from 'remotion';
import {Convocatoria} from './Convocatoria';
import {Ejes} from './Ejes';
import {Tutorial} from './Tutorial';
import {Modalidad} from './Modalidad';
import {IA} from './IA';
import {Aviso} from './Aviso';
import {Festivo} from './Festivo';
import {Postal} from './Postal';
import {PostalVideo} from './PostalVideo';
import {Propositos} from './Propositos';

export const RemotionRoot: React.FC = () => {
	return (
		<>
		<Composition
			id="Convocatoria"
			component={Convocatoria}
			durationInFrames={480}
			fps={30}
			width={1080}
			height={1920}
		/>
		<Composition
			id="Ejes"
			component={Ejes}
			durationInFrames={1560}
			fps={30}
			width={1080}
			height={1920}
		/>
		<Composition
			id="Tutorial"
			component={Tutorial}
			durationInFrames={3855}
			fps={30}
			width={1920}
			height={1080}
		/>
		<Composition
			id="Modalidad"
			component={Modalidad}
			durationInFrames={480}
			fps={30}
			width={1080}
			height={1920}
		/>
		<Composition
			id="IA"
			component={IA}
			durationInFrames={720}
			fps={30}
			width={1080}
			height={1920}
		/>
		<Composition id="Aviso" component={Aviso} durationInFrames={1} fps={30} width={1080} height={1350} />
		<Composition id="AvisoHistoria" component={Aviso} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="Navidad" component={Festivo} defaultProps={{tipo: 'navidad' as const}} durationInFrames={1} fps={30} width={1080} height={1350} />
		<Composition id="NavidadHistoria" component={Festivo} defaultProps={{tipo: 'navidad' as const}} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="AnioNuevo" component={Festivo} defaultProps={{tipo: 'anio' as const}} durationInFrames={1} fps={30} width={1080} height={1350} />
		<Composition id="AnioNuevoHistoria" component={Festivo} defaultProps={{tipo: 'anio' as const}} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="PostalNavidad" component={Postal} defaultProps={{tipo: 'navidad' as const}} durationInFrames={1} fps={30} width={1080} height={1350} />
		<Composition id="PostalNavidadHistoria" component={Postal} defaultProps={{tipo: 'navidad' as const}} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="PostalAnio" component={Postal} defaultProps={{tipo: 'anio' as const}} durationInFrames={1} fps={30} width={1080} height={1350} />
		<Composition id="PostalAnioHistoria" component={Postal} defaultProps={{tipo: 'anio' as const}} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="PostalVideoNavidad" component={PostalVideo} defaultProps={{tipo: 'navidad' as const}} durationInFrames={420} fps={30} width={1920} height={1080} />
		<Composition id="PostalVideoAnio" component={PostalVideo} defaultProps={{tipo: 'anio' as const}} durationInFrames={420} fps={30} width={1920} height={1080} />
		<Composition id="PostalVideoNavidadVertical" component={PostalVideo} defaultProps={{tipo: 'navidad' as const}} durationInFrames={420} fps={30} width={1080} height={1920} />
		<Composition id="PostalVideoAnioVertical" component={PostalVideo} defaultProps={{tipo: 'anio' as const}} durationInFrames={420} fps={30} width={1080} height={1920} />
		<Composition id="Propositos" component={Propositos} durationInFrames={1230} fps={30} width={1080} height={1920} />
		</>
	);
};
