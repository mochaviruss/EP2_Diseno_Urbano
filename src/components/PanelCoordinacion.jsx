import React, { useState, useEffect } from 'react';
import { listarTodosEntregables } from '../data/api';

const PanelCoordinacion = ({ projects = [] }) => {
    const [entregables, setEntregables] = useState([]);

    useEffect(() => {
        listarTodosEntregables()
            .then((data) => setEntregables(data || []))
            .catch(() => setEntregables([]));
    }, []);

    return (
        <div className="card shadow-sm p-3 p-md-4 border-0">
            <span className="text-muted small fw-bold">NR. 03</span>
            <h3 className="fw-bold mb-4 fs-4 fs-md-3">Panel de Coordinación — Seguimiento de Entregables</h3>

            {entregables.length > 0 ? (
                <div className="d-flex flex-column gap-3 mb-4">
                    {entregables.map((e) => (
                        <div key={e.id} className="border rounded p-3 bg-light d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <div>
                                <h5 className="fw-bold mb-1">{e.proyecto?.name || 'Proyecto'} — [{e.tipo}] v{e.version}</h5>
                                <p className="small text-muted mb-0">{e.descripcion} | Autor: {e.autor?.nombre || 'Equipo'}</p>
                                {e.observacion && <p className="small text-danger mb-0">Obs. Cliente: {e.observacion}</p>}
                            </div>
                            <span className={`badge px-3 py-2 ${e.estado === 'APROBADO' ? 'bg-success' : e.estado === 'APELADO' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                {e.estado}
              </span>
                        </div>
                    ))}
                </div>
            ) : projects.length > 0 ? (
                <div className="d-flex flex-column gap-3">
                    {projects.map((p) => (
                        <div key={p.id} className="border rounded p-3 bg-light d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <div>
                                <h5 className="fw-bold mb-1">{p.name}</h5>
                                <p className="small text-muted mb-0">Hito Actual: {p.lastDeliverable || 'Revisión General'}</p>
                            </div>
                            <span className="badge bg-warning text-dark px-3 py-2">{p.status}</span>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="alert alert-info text-center py-4 my-3" role="alert">
                    <h5 className="fw-bold mb-1">No hay tareas de coordinación</h5>
                    <p className="small mb-0 text-muted">Actualmente no existen cronogramas ni hitos pendientes.</p>
                </div>
            )}
        </div>
    );
};

export default PanelCoordinacion;