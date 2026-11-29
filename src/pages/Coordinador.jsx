import { useEffect, useState } from 'react';
import { Alert } from 'react-bootstrap';
import PaginaRol from '../components/PaginaRol';
import PanelCoordinacion from '../components/PanelCoordinacion';
import { getProyectos, getEntregables } from '../data/api';

const Coordinador = () => {
  const [proyectos, setProyectos] = useState([]);
  const [entregables, setEntregables] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    getProyectos().then(setProyectos).catch((e) => setError(e.message));
    getEntregables().then(setEntregables).catch((e) => setError(e.message));
  }, []);

  return (
    <PaginaRol
      titulo="Panel de Coordinación"
      subtitulo="Gestión de tareas, programación de eventos y monitoreo de estados"
    >
      {error && <Alert variant="danger">{error}</Alert>}
      <PanelCoordinacion projects={proyectos} entregables={entregables} />
    </PaginaRol>
  );
};

export default Coordinador;
