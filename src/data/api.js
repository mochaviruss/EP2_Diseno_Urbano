import { API_URL } from './db';

const pedir = async (ruta, metodo = 'GET', cuerpo) => {
  const token = localStorage.getItem('token');
  let res;
  try {
    res = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor.');
  }
  const datos = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(datos?.message || 'No se pudo completar la operación.');
  }
  return datos;
};

export const getProyectos = () => pedir('/proyectos');
export const getClientes = () => pedir('/usuarios/clientes');
export const getMisProyectos = () => pedir('/proyectos/mios');
export const getEntregables = () => pedir('/entregables');
export const getMisEntregables = () => pedir('/entregables/mios');
export const crearEntregable = (entregable) => pedir('/entregables', 'POST', entregable);
export const revisarEntregable = (id, revision) => pedir(`/entregables/${id}/revision`, 'PUT', revision);
export const crearPago = (pago) => pedir('/pagos', 'POST', pago);
