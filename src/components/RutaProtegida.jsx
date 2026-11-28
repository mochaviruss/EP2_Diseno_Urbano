import { Navigate } from 'react-router-dom';
import { leerSesion, RUTAS_POR_ROL } from '../data/sesion';

const RutaProtegida = ({ roles, children }) => {
  const sesion = leerSesion();

  if (!sesion) {
    return <Navigate to="/" replace state={{ aviso: 'Debe iniciar sesión para entrar a esa página.' }} />;
  }

  if (!roles.includes(sesion.rol)) {
    return <Navigate to={RUTAS_POR_ROL[sesion.rol] || '/'} replace />;
  }

  return children;
};

export default RutaProtegida;
