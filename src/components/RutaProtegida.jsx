import React from 'react';
import { Navigate } from 'react-router-dom';
import { estaAutenticado, obtenerRol } from '../data/sesion';

export default function RutaProtegida({ rolesPermitidos, children }) {
    if (!estaAutenticado()) {
        return <Navigate to="/" replace />;
    }

    const rolActual = obtenerRol();
    if (rolesPermitidos && rolesPermitidos.length > 0 && !rolesPermitidos.includes(rolActual)) {
        return <Navigate to="/" replace />;
    }

    return children;
}