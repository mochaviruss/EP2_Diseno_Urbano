import PaginaRol from '../components/PaginaRol';
import PortalCliente from '../components/PortalCliente';
import { useProyectos } from '../data/useProyectos';

const Cliente = () => {
  const proyectos = useProyectos();
  return (
    <PaginaRol
      titulo="Portal del Cliente"
      subtitulo="¡Bienvenido! Aquí puedes revisar el estado y avance de tus proyectos"
    >
      <PortalCliente projects={proyectos} />
    </PaginaRol>
  );
};

export default Cliente;
