import { useEffect, useState } from 'react';
import PaginaRol from '../components/PaginaRol';
import PanelEstructural from '../components/PanelEstructural';
import { getProyectos, crearEntregable } from '../data/api';

const Ingeniero = () => {
  const [proyectos, setProyectos] = useState([]);

  useEffect(() => {
    getProyectos()
      .then((lista) => setProyectos(lista.filter((p) => p.status !== 'CANCELADO')))
      .catch(() => setProyectos([]));
  }, []);

  const enviar = (proyectoId, descripcion) => crearEntregable({ proyectoId, descripcion });

  return (
    <PaginaRol
      titulo="Panel Estructural"
      subtitulo="Módulo de revisión de planos, reportes de fallas y entrega de cálculos"
    >
      <PanelEstructural projects={proyectos} onEnviar={enviar} />
    </PaginaRol>
  );
};

export default Ingeniero;
