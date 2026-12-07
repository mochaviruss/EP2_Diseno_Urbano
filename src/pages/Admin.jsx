import { useState, useEffect } from 'react';
import { Form, Row, Col, Alert, Nav } from 'react-bootstrap';
import PaginaRol from '../components/PaginaRol';
import PanelAdmin from '../components/PanelAdmin';
import { addProject, getProjects, deleteProject, updateProject, syncProjectsFromApi } from '../data/db';
import {
  listarUsuarios,
  listarClientes,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  listarTodosPagos,
  reembolsarPago
} from '../data/api';

const Admin = () => {
  const [tabActiva, setTabActiva] = useState('proyectos');

  // --- ESTADO PROYECTOS ---
  const estadoInicial = { code: '', name: '', startDate: '', status: 'PLANIFICADO', progress: 0, estimatedCost: '', clienteId: '' };
  const [formData, setFormData] = useState(estadoInicial);
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);
  const [listaProyectos, setListaProyectos] = useState(() => [...getProjects()]);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [idEdicion, setIdEdicion] = useState(null);

  // --- ESTADO USUARIOS ---
  const usuarioInicial = { nombre: '', correo: '', clave: '', rol: 'CLIENTE' };
  const [usuarios, setUsuarios] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [formUsuario, setFormUsuario] = useState(usuarioInicial);
  const [idUsuarioEdicion, setIdUsuarioEdicion] = useState(null);

  // --- ESTADO REPORTE FINANCIERO (PAGOS) ---
  const [pagos, setPagos] = useState([]);

  const cargarTodoAdmin = async () => {
    await syncProjectsFromApi();
    setListaProyectos([...getProjects()]);
    try {
      const [usrs, pgs, clts] = await Promise.all([listarUsuarios(), listarTodosPagos(), listarClientes()]);
      setUsuarios(usrs || []);
      setClientes(clts || []);
      setPagos(pgs || []);
    } catch (err) {
      console.warn('Error cargando usuarios/pagos:', err);
    }
  };

  useEffect(() => {
    const actualizar = () => setListaProyectos([...getProjects()]);
    window.addEventListener('projectsUpdated', actualizar);
    cargarTodoAdmin();
    return () => window.removeEventListener('projectsUpdated', actualizar);
  }, []);

  const mostrarExito = (txt) => {
    setMensaje(txt);
    setError(null);
    setTimeout(() => setMensaje(null), 3500);
  };

  // --- HANDLERS PROYECTOS ---
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const codigo = formData.code.trim().toUpperCase();
    if (!codigo || !formData.name.trim() || !String(formData.estimatedCost).trim()) {
      setError('Complete los campos obligatorios (no se aceptan solo espacios).');
      return;
    }
    if (listaProyectos.some((p) => p.code === codigo && p.id !== idEdicion)) {
      setError(`Ya existe un proyecto con el codigo ${codigo}.`);
      return;
    }
    setError(null);
    const datos = { ...formData, code: codigo, name: formData.name.trim(), progress: Number(formData.progress) };

    try {
      if (modoEdicion) {
        await updateProject(idEdicion, datos);
        mostrarExito('Proyecto actualizado con exito.');
      } else {
        await addProject(datos);
        mostrarExito('Proyecto agregado con exito.');
      }
    } catch (err) {
      setError(err.message);
      return;
    }

    setFormData(estadoInicial);
    setModoEdicion(false);
    setIdEdicion(null);
    setListaProyectos([...getProjects()]);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Seguro que deseas eliminar este proyecto?')) {
      try {
        await deleteProject(id);
        if (id === idEdicion) cancelarEdicion();
        setListaProyectos([...getProjects()]);
        mostrarExito('Proyecto eliminado.');
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const handleEdit = (proyecto) => {
    setModoEdicion(true);
    setIdEdicion(proyecto.id);
    setFormData({
      code: proyecto.code,
      name: proyecto.name,
      startDate: proyecto.startDate,
      status: proyecto.status,
      progress: proyecto.progress,
      estimatedCost: proyecto.estimatedCost,
      clienteId: proyecto.clienteId || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelarEdicion = () => {
    setModoEdicion(false);
    setIdEdicion(null);
    setFormData(estadoInicial);
    setError(null);
  };

  // --- HANDLERS USUARIOS ---
  const handleGuardarUsuario = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (idUsuarioEdicion) {
        await actualizarUsuario(idUsuarioEdicion, formUsuario);
        mostrarExito('Usuario actualizado correctamente.');
      } else {
        await crearUsuario(formUsuario);
        mostrarExito('Usuario creado correctamente.');
      }
      setFormUsuario(usuarioInicial);
      setIdUsuarioEdicion(null);
      setUsuarios(await listarUsuarios());
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditarUsuario = (u) => {
    setIdUsuarioEdicion(u.id);
    setFormUsuario({ nombre: u.nombre, correo: u.correo, clave: '', rol: u.rol });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEliminarUsuario = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este usuario?')) return;
    try {
      await eliminarUsuario(id);
      mostrarExito('Usuario eliminado.');
      setUsuarios(await listarUsuarios());
    } catch (err) {
      setError(err.message);
    }
  };

  // --- HANDLER REEMBOLSO ---
  const handleReembolsar = async (id) => {
    if (!window.confirm('¿Confirmar devolución/reembolso de este adelanto?')) return;
    try {
      await reembolsarPago(id);
      mostrarExito('Reembolso procesado correctamente.');
      setPagos(await listarTodosPagos());
    } catch (err) {
      setError(err.message);
    }
  };

  const totalRecaudado = pagos
      .filter((p) => p.estado !== 'REEMBOLSADO')
      .reduce((acc, p) => acc + Number(p.monto || 0), 0);

  return (
      <PaginaRol
          titulo="Panel de Administracion"
          subtitulo="Gestion de proyectos, usuarios del sistema y reporte financiero"
      >
        <Nav variant="pills" className="mb-4 menu-admin gap-2" activeKey={tabActiva} onSelect={(k) => { setTabActiva(k); setError(null); }}>
          <Nav.Item>
            <Nav.Link eventKey="proyectos">1. Proyectos (CRUD)</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="usuarios">2. Usuarios del Sistema (CRUD)</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="finanzas">3. Reporte Financiero y Devoluciones</Nav.Link>
          </Nav.Item>
        </Nav>

        {mensaje && <Alert variant="success">{mensaje}</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}

        {tabActiva === 'proyectos' && (
            <>
              <div className="tarjeta-panel shadow-sm mb-4">
                <div className="tarjeta-panel-encabezado">
                  <h2>{modoEdicion ? 'Editar Proyecto' : 'Registrar Nuevo Proyecto'}</h2>
                </div>

                <Form onSubmit={handleSubmit}>
                  <Row className="mb-3">
                    <Form.Group controlId="code" as={Col} md="4">
                      <Form.Label className="form-label">Codigo</Form.Label>
                      <Form.Control type="text" name="code" value={formData.code} onChange={handleChange} required />
                    </Form.Group>
                    <Form.Group controlId="name" as={Col} md="8">
                      <Form.Label className="form-label">Nombre del Proyecto</Form.Label>
                      <Form.Control type="text" name="name" value={formData.name} onChange={handleChange} required />
                    </Form.Group>
                  </Row>
                  <Row className="mb-3">
                    <Form.Group controlId="startDate" as={Col} md="4">
                      <Form.Label className="form-label">Fecha de Inicio</Form.Label>
                      <Form.Control type="date" name="startDate" value={formData.startDate} onChange={handleChange} required />
                    </Form.Group>
                    <Form.Group controlId="status" as={Col} md="4">
                      <Form.Label className="form-label">Estado</Form.Label>
                      <Form.Select name="status" value={formData.status} onChange={handleChange}>
                        <option value="PLANIFICADO">Planificado</option>
                        <option value="EN CURSO">En Curso</option>
                        <option value="ENTREGADO">Entregado</option>
                        <option value="CANCELADO">Cancelado</option>
                      </Form.Select>
                    </Form.Group>
                    <Form.Group controlId="progress" as={Col} md="4">
                      <Form.Label className="form-label">Avance (%)</Form.Label>
                      <Form.Control type="number" name="progress" min="0" max="100" value={formData.progress} onChange={handleChange} />
                    </Form.Group>
                  </Row>
                  <Row className="mb-4">
                    <Form.Group controlId="estimatedCost" as={Col} md="6">
                      <Form.Label className="form-label">Costo Estimado</Form.Label>
                      <Form.Control type="text" name="estimatedCost" value={formData.estimatedCost} onChange={handleChange} required />
                    </Form.Group>
                    <Form.Group controlId="clienteId" as={Col} md="6">
                      <Form.Label className="form-label">Cliente</Form.Label>
                      <Form.Select name="clienteId" value={formData.clienteId} onChange={handleChange}>
                        <option value="">Sin cliente</option>
                        {clientes.map((c) => (
                          <option key={c.id} value={c.id}>{c.nombre}</option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Row>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-dark boton-responsivo">
                      {modoEdicion ? 'Actualizar Proyecto' : 'Guardar Proyecto'}
                    </button>
                    {modoEdicion && (
                        <button type="button" className="btn btn-outline-secondary boton-responsivo" onClick={cancelarEdicion}>
                          Cancelar
                        </button>
                    )}
                  </div>
                </Form>
              </div>

              <PanelAdmin projects={listaProyectos} onEditar={handleEdit} onEliminar={handleDelete} />
            </>
        )}

        {tabActiva === 'usuarios' && (
            <>
              <div className="tarjeta-panel shadow-sm mb-4">
                <div className="tarjeta-panel-encabezado">
                  <h2>{idUsuarioEdicion ? 'Editar Usuario' : 'Crear Usuario del Sistema'}</h2>
                </div>
                <Form onSubmit={handleGuardarUsuario}>
                  <Row className="mb-3">
                    <Form.Group as={Col} md="4">
                      <Form.Label className="form-label">Nombre Completo</Form.Label>
                      <Form.Control
                          type="text"
                          value={formUsuario.nombre}
                          onChange={(e) => setFormUsuario({ ...formUsuario, nombre: e.target.value })}
                          required
                      />
                    </Form.Group>
                    <Form.Group as={Col} md="4">
                      <Form.Label className="form-label">Correo</Form.Label>
                      <Form.Control
                          type="email"
                          value={formUsuario.correo}
                          onChange={(e) => setFormUsuario({ ...formUsuario, correo: e.target.value })}
                          required
                      />
                    </Form.Group>
                    <Form.Group as={Col} md="4">
                      <Form.Label className="form-label">Rol</Form.Label>
                      <Form.Select
                          value={formUsuario.rol}
                          onChange={(e) => setFormUsuario({ ...formUsuario, rol: e.target.value })}
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="CLIENTE">CLIENTE</option>
                        <option value="ARQUITECTO">ARQUITECTO</option>
                        <option value="COORDINADOR">COORDINADOR</option>
                        <option value="DISENADOR">DISENADOR</option>
                        <option value="INGENIERO">INGENIERO</option>
                      </Form.Select>
                    </Form.Group>
                  </Row>
                  <Row className="mb-3">
                    <Form.Group as={Col} md="6">
                      <Form.Label className="form-label">
                        {idUsuarioEdicion ? 'Nueva Contraseña (dejar vacío para mantener)' : 'Contraseña (mín. 6 caracteres)'}
                      </Form.Label>
                      <Form.Control
                          type="password"
                          value={formUsuario.clave}
                          onChange={(e) => setFormUsuario({ ...formUsuario, clave: e.target.value })}
                          required={!idUsuarioEdicion}
                      />
                    </Form.Group>
                  </Row>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-dark boton-responsivo">
                      {idUsuarioEdicion ? 'Actualizar Usuario' : 'Crear Usuario'}
                    </button>
                    {idUsuarioEdicion && (
                        <button
                            type="button"
                            className="btn btn-outline-secondary boton-responsivo"
                            onClick={() => { setIdUsuarioEdicion(null); setFormUsuario(usuarioInicial); }}
                        >
                          Cancelar
                        </button>
                    )}
                  </div>
                </Form>
              </div>

              <div className="tarjeta-panel shadow-sm">
                <h3 className="fw-bold mb-3">Usuarios Registrados ({usuarios.length})</h3>
                <div className="table-responsive">
                  <table className="table align-middle text-nowrap">
                    <thead>
                    <tr>
                      <th>ID</th>
                      <th>NOMBRE</th>
                      <th>CORREO</th>
                      <th>ROL</th>
                      <th>ACCIONES</th>
                    </tr>
                    </thead>
                    <tbody>
                    {usuarios.map((u) => (
                        <tr key={u.id}>
                          <td>{u.id}</td>
                          <td className="fw-bold">{u.nombre}</td>
                          <td>{u.correo}</td>
                          <td><span className="badge bg-dark">{u.rol}</span></td>
                          <td>
                            <div className="d-flex gap-2">
                              <button className="btn btn-warning btn-sm" onClick={() => handleEditarUsuario(u)}>Editar</button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleEliminarUsuario(u.id)}>Eliminar</button>
                            </div>
                          </td>
                        </tr>
                    ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
        )}

        {tabActiva === 'finanzas' && (
            <div className="tarjeta-panel shadow-sm">
              <div className="row g-3 mb-4">
                <div className="col-12 col-md-4">
                  <div className="card bg-dark text-white p-3 border-0 rounded text-center">
                    <span className="small text-uppercase">Total Adelantos Pagados</span>
                    <h3 className="fw-bold mb-0">${totalRecaudado.toLocaleString('es-CL')}</h3>
                  </div>
                </div>
                <div className="col-12 col-md-4">
                  <div className="card bg-success text-white p-3 border-0 rounded text-center">
                    <span className="small text-uppercase">Transacciones Activas</span>
                    <h3 className="fw-bold mb-0">{pagos.filter((p) => p.estado !== 'REEMBOLSADO').length}</h3>
                  </div>
                </div>
                <div className="col-12 col-md-4">
                  <div className="card bg-danger text-white p-3 border-0 rounded text-center">
                    <span className="small text-uppercase">Reembolsos / Devoluciones</span>
                    <h3 className="fw-bold mb-0">{pagos.filter((p) => p.estado === 'REEMBOLSADO').length}</h3>
                  </div>
                </div>
              </div>

              <h3 className="fw-bold mb-3">Reporte de Pagos y Adelantos (10%)</h3>
              {pagos.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table align-middle text-nowrap">
                      <thead>
                      <tr>
                        <th>ID</th>
                        <th>PROYECTO</th>
                        <th>CLIENTE</th>
                        <th>MONTO ADELANTO</th>
                        <th>ESTADO</th>
                        <th>ACCIONES</th>
                      </tr>
                      </thead>
                      <tbody>
                      {pagos.map((pago) => (
                          <tr key={pago.id}>
                            <td>#{pago.id}</td>
                            <td className="fw-bold">{pago.proyecto?.code} - {pago.proyecto?.name}</td>
                            <td>{pago.nombre} ({pago.correo})</td>
                            <td>${Number(pago.monto || 0).toLocaleString('es-CL')}</td>
                            <td>
                        <span className={`badge ${pago.estado === 'REEMBOLSADO' ? 'bg-danger' : 'bg-success'}`}>
                          {pago.estado || 'PAGADO'}
                        </span>
                            </td>
                            <td>
                              {pago.estado !== 'REEMBOLSADO' && (
                                  <button className="btn btn-outline-danger btn-sm" onClick={() => handleReembolsar(pago.id)}>
                                    Devolver / Reembolsar
                                  </button>
                              )}
                            </td>
                          </tr>
                      ))}
                      </tbody>
                    </table>
                  </div>
              ) : (
                  <div className="alert alert-info">Aún no hay pagos registrados en el sistema.</div>
              )}
            </div>
        )}
      </PaginaRol>
  );
};

export default Admin;