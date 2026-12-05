import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import NavigationBar from './components/Navbar';
import RutaProtegida from './components/RutaProtegida';
import Home from './pages/Home';
import Admin from './pages/Admin';
import Categorias from './pages/Categorias';
import DetalleProyecto from './pages/DetalleProyecto';
import Checkout from './pages/Checkout';
import ResultadoCompra from './pages/ResultadoCompra';
import Cliente from './pages/Cliente';
import Arquitecto from './pages/Arquitecto';
import Coordinador from './pages/Coordinador';
import Disenador from './pages/Disenador';
import Ingeniero from './pages/Ingeniero';
import { verificarYRenovarSesion } from './data/sesion';

function App() {
    useEffect(() => {
        verificarYRenovarSesion();
    }, []);

    return (
        <div className="w-100 min-vh-100 bg-light d-flex flex-column">
            <NavigationBar />
            <main className="flex-grow-1">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/categorias" element={<Categorias />} />
                    <Route path="/proyectos/:codigo" element={<DetalleProyecto />} />

                    <Route
                        path="/admin"
                        element={
                            <RutaProtegida rolesPermitidos={['ADMIN']}>
                                <Admin />
                            </RutaProtegida>
                        }
                    />
                    <Route
                        path="/checkout"
                        element={
                            <RutaProtegida rolesPermitidos={['CLIENTE', 'ADMIN']}>
                                <Checkout />
                            </RutaProtegida>
                        }
                    />
                    <Route
                        path="/checkout/exito"
                        element={
                            <RutaProtegida rolesPermitidos={['CLIENTE', 'ADMIN']}>
                                <ResultadoCompra exito={true} />
                            </RutaProtegida>
                        }
                    />
                    <Route
                        path="/checkout/error"
                        element={
                            <RutaProtegida rolesPermitidos={['CLIENTE', 'ADMIN']}>
                                <ResultadoCompra exito={false} />
                            </RutaProtegida>
                        }
                    />
                    <Route
                        path="/cliente"
                        element={
                            <RutaProtegida rolesPermitidos={['CLIENTE', 'ADMIN']}>
                                <Cliente />
                            </RutaProtegida>
                        }
                    />
                    <Route
                        path="/arquitecto"
                        element={
                            <RutaProtegida rolesPermitidos={['ARQUITECTO', 'ADMIN']}>
                                <Arquitecto />
                            </RutaProtegida>
                        }
                    />
                    <Route
                        path="/coordinador"
                        element={
                            <RutaProtegida rolesPermitidos={['COORDINADOR', 'ADMIN']}>
                                <Coordinador />
                            </RutaProtegida>
                        }
                    />
                    <Route
                        path="/disenador"
                        element={
                            <RutaProtegida rolesPermitidos={['DISENADOR', 'ADMIN']}>
                                <Disenador />
                            </RutaProtegida>
                        }
                    />
                    <Route
                        path="/ingeniero"
                        element={
                            <RutaProtegida rolesPermitidos={['INGENIERO', 'ADMIN']}>
                                <Ingeniero />
                            </RutaProtegida>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
            <footer className="bg-dark text-white text-center py-3 mt-auto w-100">
                <small>© 2026 Diseño Urbano Team-Panco. Soporte: TeamPanco@ShelterBuildings.com</small>
            </footer>
        </div>
    );
}

export default App;