import { useEffect, useState } from 'react';
import { Alert } from 'react-bootstrap';
import PaginaRol from '../components/PaginaRol';
import PortalCliente from '../components/PortalCliente';
import { getMisProyectos, getMisEntregables, revisarEntregable } from '../data/api';

const Cliente = () => {
  const [proyectos, setProyectos] = useState([]);
  const [entregables, setEntregables] = useState([]);
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);

  const cargar = () => {
    getMisProyectos().then(setProyectos).catch((e) => setError(e.message));
    getMisEntregables().then(setEntregables).catch((e) => setError(e.message));
  };

  useEffect(() => {
    cargar();
  }, []);

  const revisar = async (id, aprobado, observacion) => {
    try {
      await revisarEntregable(id, { aprobado, observacion });
      setError(null);
      setMensaje(aprobado ? 'Entregable aprobado exitosamente.' : 'Apelación enviada.');
      cargar();
      return true;
    } catch (e) {
      setMensaje(null);
      setError(e.message);
      return false;
    }
  };

  return (
    <PaginaRol
      titulo="Portal del Cliente"
      subtitulo="¡Bienvenido! Aquí puedes revisar el estado y avance de tus proyectos"
    >
      {mensaje && <Alert variant="success">{mensaje}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}
      <PortalCliente projects={proyectos} entregables={entregables} onRevisar={revisar} />
    </PaginaRol>
  );
};

export default Cliente;
