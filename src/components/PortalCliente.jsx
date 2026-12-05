import React, { useState, useEffect } from 'react';
import { obtenerMisProyectos, listarMisEntregables, revisarEntregable } from '../data/api';

const PortalCliente = ({ projects = [] }) => {
    const [misProyectos, setMisProyectos] = useState(projects);
    const [entregables, setEntregables] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [obs, setObs] = useState({});
    const [mensaje, setMensaje] = useState(null);

    const cargarDatos = async () => {
        try {
            const [proys, ents] = await Promise.all([obtenerMisProyectos(), listarMisEntregables()]);
            if (Array.isArray(proys)) setMisProyectos(proys);
            if (Array.isArray(ents)) setEntregables(ents);
        } catch {
            setMisProyectos(projects);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, []);

    const handleRevision = async (entregableId, aprobado) => {
        setMensaje(null);
        try {
            await revisarEntregable(entregableId, aprobado, obs[entregableId] || '');
            setMensaje({
                tipo: 'success',
                texto: aprobado ? 'Entregable aprobado correctamente.' : 'Apelación enviada con sus observaciones.'
            });
            await cargarDatos();
        } catch (err) {
            setMensaje({ tipo: 'danger', texto: err.message });
        }
    };

    const filteredProjects = misProyectos.filter((p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="card shadow-sm p-3 p-md-4 border-0 w-100">
            <span className="text-muted small fw-bold">NR. 01</span>
            <h3 className="fw-bold mb-3 fs-4 fs-md-3">Mis Proyectos y Entregables</h3>

            {mensaje && <div className={`alert alert-${mensaje.tipo}`}>{mensaje.texto}</div>}

            <div className="mb-4">
                <input
                    type="text"
                    className="form-control form-control-lg fs-6"
                    placeholder="Buscar proyecto por nombre..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="d-flex flex-column gap-4 w-100">
                {filteredProjects.length > 0 ? (
                    filteredProjects.map((p) => {
                        const entregablesProyecto = entregables.filter((e) => e.proyecto?.id === p.id);
                        return (
                            <div key={p.id} className="border rounded p-3 p-md-4 bg-white w-100">
                                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-2">
                                    <h4 className="fw-bold mb-0 fs-5">{p.code} - {p.name}</h4>
                                    <span className="badge bg-dark px-3 py-2 align-self-start align-self-sm-center">{p.status}</span>
                                </div>

                                <div className="row g-2 mb-3">
                                    <div className="col-12 col-md-6">
                                        <p className="text-muted small mb-0"><strong>Fecha de Inicio:</strong> {p.startDate || '2025-10-01'}</p>
                                    </div>
                                    <div className="col-12 col-md-6">
                                        <p className="text-muted small mb-0"><strong>Último Entregable:</strong> {p.lastDeliverable || 'N/A'}</p>
                                    </div>
                                </div>

                                <h6 className="fw-bold text-uppercase small text-muted mt-3 mb-2">Entregables para Revisión</h6>
                                {entregablesProyecto.length > 0 ? (
                                    entregablesProyecto.map((ent) => (
                                        <div key={ent.id} className="border rounded p-3 mb-2 bg-light">
                                            <div className="d-flex justify-content-between align-items-center mb-2">
                                                <span><strong>[{ent.tipo}]</strong> {ent.descripcion} (v{ent.version})</span>
                                                <span className={`badge ${ent.estado === 'APROBADO' ? 'bg-success' : ent.estado === 'APELADO' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                          {ent.estado}
                        </span>
                                            </div>
                                            {ent.estado === 'PENDIENTE' && (
                                                <>
                          <textarea
                              className="form-control mb-2"
                              rows="2"
                              placeholder="Escribe observaciones (obligatorio si vas a apelar)..."
                              value={obs[ent.id] || ''}
                              onChange={(e) => setObs({ ...obs, [ent.id]: e.target.value })}
                          />
                                                    <div className="d-flex flex-column flex-sm-row gap-2">
                                                        <button
                                                            className="btn btn-dark fw-bold w-100 py-2"
                                                            onClick={() => handleRevision(ent.id, true)}
                                                        >
                                                            APROBAR ENTREGABLE
                                                        </button>
                                                        <button
                                                            className="btn btn-outline-dark fw-bold w-100 py-2"
                                                            onClick={() => handleRevision(ent.id, false)}
                                                        >
                                                            ENVIAR APELACIÓN
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-muted small mb-0">No hay entregables cargados aún para este proyecto.</p>
                                )}
                            </div>
                        );
                    })
                ) : (
                    <div className="alert alert-info text-center py-4 my-3 w-100" role="alert">
                        <h5 className="fw-bold mb-1">No se encontraron proyectos</h5>
                        <p className="small mb-0 text-muted">Intenta con otro término de búsqueda o verifica los registros.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PortalCliente;