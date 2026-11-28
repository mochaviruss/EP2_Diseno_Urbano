import { useNavigate, useLocation } from 'react-router-dom';
import Login from '../components/Login';

const RUTAS = {
  cliente: '/cliente',
  arquitectura: '/arquitecto',
  coordinacion: '/coordinador',
  diseno: '/disenador',
  estructural: '/ingeniero',
  admin: '/admin',
};

const Home = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  return <Login onSelectRole={(rol) => navigate(RUTAS[rol])} aviso={state?.aviso} />;
};

export default Home;
