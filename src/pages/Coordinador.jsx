import PaginaRol from '../components/PaginaRol';
import PanelCoordinacion from '../components/PanelCoordinacion';
import { useProyectos } from '../data/useProyectos';

const Coordinador = () => {
  const proyectos = useProyectos();
  return (
    <PaginaRol
      titulo="Panel de Coordinación"
      subtitulo="Gestión de tareas, programación de eventos y monitoreo de estados"
    >
      <PanelCoordinacion projects={proyectos} />
    </PaginaRol>
  );
};

export default Coordinador;
