import {Composition} from 'remotion';
import {Convocatoria} from './Convocatoria';
import {Ejes} from './Ejes';
import {Tutorial} from './Tutorial';
import {Modalidad} from './Modalidad';
import {IA} from './IA';
import {Aviso} from './Aviso';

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
		</>
	);
};
