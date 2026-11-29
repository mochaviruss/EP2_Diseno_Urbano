import { useEffect, useState } from 'react';
import PaginaRol from '../components/PaginaRol';
import PanelDisenoGrafico from '../components/PanelDisenoGrafico';
import { getProyectos, crearEntregable } from '../data/api';

const Disenador = () => {
  const [proyectos, setProyectos] = useState([]);

  useEffect(() => {
    getProyectos()
      .then((lista) => setProyectos(lista.filter((p) => p.status !== 'CANCELADO')))
      .catch(() => setProyectos([]));
  }, []);

  const enviar = (proyectoId, descripcion) => crearEntregable({ proyectoId, descripcion });

  return (
    <PaginaRol
      titulo="Panel de Diseño Gráfico"
      subtitulo="Módulo de entregables y revisión de solicitudes"
    >
      <PanelDisenoGrafico projects={proyectos} onEnviar={enviar} />
    </PaginaRol>
  );
};

export default Disenador;
