import PaginaRol from '../components/PaginaRol';
import PanelEstructural from '../components/PanelEstructural';
import { useProyectos } from '../data/useProyectos';

const Ingeniero = () => {
  const proyectos = useProyectos();
  return (
    <PaginaRol
      titulo="Panel Estructural"
      subtitulo="Módulo de revisión de planos, reportes de fallas y entrega de cálculos"
    >
      <PanelEstructural projects={proyectos} />
    </PaginaRol>
  );
};

export default Ingeniero;
