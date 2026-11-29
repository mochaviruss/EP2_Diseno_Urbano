import { useEffect, useState } from 'react';
import { getProjects } from './db';

export const useProyectos = () => {
  const [proyectos, setProyectos] = useState(() => [...getProjects()]);

  useEffect(() => {
    const actualizar = () => setProyectos([...getProjects()]);
    window.addEventListener('projectsUpdated', actualizar);
    actualizar();
    return () => window.removeEventListener('projectsUpdated', actualizar);
  }, []);

  return proyectos;
};
