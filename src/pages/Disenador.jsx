import PaginaRol from '../components/PaginaRol';
import PanelDisenoGrafico from '../components/PanelDisenoGrafico';
import { useProyectos } from '../data/useProyectos';

const Disenador = () => {
  const proyectos = useProyectos();
  return (
    <PaginaRol
      titulo="Panel de Diseño Gráfico"
      subtitulo="Módulo de entregables y revisión de solicitudes"
    >
      <PanelDisenoGrafico projects={proyectos} />
    </PaginaRol>
  );
};

export default Disenador;
