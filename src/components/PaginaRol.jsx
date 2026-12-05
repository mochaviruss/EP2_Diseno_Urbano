import { useNavigate } from 'react-router-dom';
import Header from './Header';
import { cerrarSesion } from '../data/sesion';

const PaginaRol = ({ titulo, subtitulo, children }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        cerrarSesion();
        navigate('/');
    };

    return (
        <>
            <Header title={titulo} subtitle={subtitulo} onLogout={handleLogout} />
            <div className="container-fluid px-3 px-md-5 my-4 pb-5">{children}</div>
        </>
    );
};

export default PaginaRol;