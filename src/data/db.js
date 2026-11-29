export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

export let initialProjects = [];

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

const formatCLP = (val) => {
  if (typeof val === 'number') return '$' + val.toLocaleString('es-CL');
  return val || '$0';
};

const parseCostNumber = (val) => {
  if (typeof val === 'number') return val;
  const digits = String(val || '0').replace(/\D/g, '');
  return digits ? Number(digits) : 0;
};

const mapFromBackend = (p) => ({
  id: p.id,
  code: p.code || '',
  name: p.name || '',
  startDate: p.startDate || '2026-01-01',
  lastDeliverable: p.lastDeliverable || 'N/A',
  status: p.status || 'PLANIFICADO',
  progress: Number(p.progress ?? 0),
  estimatedCost: formatCLP(p.estimatedCost),
  image: p.image || '/img/proyecto-cliente.jpg',
  clienteId: p.cliente?.id ?? null,
  clienteNombre: p.cliente?.nombre || ''
});

const mapToBackend = (p) => ({
  code: p.code,
  name: p.name,
  startDate: p.startDate || '2026-01-01',
  lastDeliverable: p.lastDeliverable || 'N/A',
  status: p.status || 'PLANIFICADO',
  progress: Number(p.progress || 0),
  estimatedCost: parseCostNumber(p.estimatedCost),
  image: p.image || '/img/proyecto-cliente.jpg',
  clienteId: p.clienteId ? Number(p.clienteId) : null
});

export const syncProjectsFromApi = async () => {
  try {
    const res = await fetch(`${API_URL}/proyectos`, { headers: getAuthHeaders() });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        const mapped = data.map(mapFromBackend);
        initialProjects.splice(0, initialProjects.length, ...mapped);
        window.dispatchEvent(new Event('projectsUpdated'));
        return mapped;
      }
    }
  } catch (err) {
    console.warn('Error cargando proyectos desde API:', err);
  }
  return initialProjects;
};

syncProjectsFromApi();

export const getProjects = () => initialProjects;

const enviar = async (ruta, metodo, cuerpo) => {
  let res;
  try {
    res = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: getAuthHeaders(),
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor.');
  }
  if (!res.ok) {
    const datos = await res.json().catch(() => null);
    throw new Error(datos?.message || 'No se pudo completar la operación.');
  }
  return res;
};

export const addProject = async (nuevoProyecto) => {
  const res = await enviar('/proyectos', 'POST', mapToBackend(nuevoProyecto));
  const creado = mapFromBackend(await res.json());
  initialProjects.push(creado);
  window.dispatchEvent(new Event('projectsUpdated'));
  return creado;
};

export const deleteProject = async (id) => {
  await enviar(`/proyectos/${id}`, 'DELETE');
  const index = initialProjects.findIndex((project) => project.id === id);
  if (index !== -1) initialProjects.splice(index, 1);
  window.dispatchEvent(new Event('projectsUpdated'));
};

export const updateProject = async (id, proyectoActualizado) => {
  const res = await enviar(`/proyectos/${id}`, 'PUT', mapToBackend(proyectoActualizado));
  const actualizado = mapFromBackend(await res.json());
  const index = initialProjects.findIndex((project) => project.id === id);
  if (index !== -1) initialProjects[index] = actualizado;
  window.dispatchEvent(new Event('projectsUpdated'));
};
