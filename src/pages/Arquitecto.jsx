import { useState, useEffect } from 'react';
import { Form, Row, Col, Alert } from 'react-bootstrap';
import PaginaRol from '../components/PaginaRol';
import { getProjects, syncProjectsFromApi } from '../data/db';
import { crearEntregable } from '../data/api';

const Arquitecto = () => {
  const [proyectos, setProyectos] = useState(() => getProjects());
  const [formData, setFormData] = useState({ proyectoId: '', version: '', fecha: '', comentario: '' });
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    syncProjectsFromApi().then((data) => setProyectos(data || []));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const subirPlano = async () => {
    if (!formData.proyectoId || !formData.version.trim() || !formData.fecha || !formData.comentario.trim()) {
      setError('Debe completar todos los campos obligatorios.');
      setMensaje(null);
      return;
    }

    setEnviando(true);
    setError(null);
    try {
      await crearEntregable({
        proyectoId: Number(formData.proyectoId),
        version: formData.version.trim(),
        fecha: formData.fecha,
        descripcion: formData.comentario.trim()
      });
      await syncProjectsFromApi();
      setMensaje('Plano registrado exitosamente en base de datos.');
      setFormData({ proyectoId: '', version: '', fecha: '', comentario: '' });
      setTimeout(() => setMensaje(null), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
      <PaginaRol
          titulo="Panel de Arquitectura"
          subtitulo="Módulo de carga de versiones, planos y actualización de revisión"
      >
        <Row className="justify-content-center">
          <Col md={8}>
            <div className="tarjeta-panel shadow-sm">
              <span className="numero-tarjeta">NR. 01</span>
              <div className="tarjeta-panel-encabezado">
                <h2>Subir Nueva Version de Plano</h2>
              </div>
              {error && <Alert variant="danger">{error}</Alert>}
              {mensaje && <Alert variant="success">{mensaje}</Alert>}

              <Form>
                <Row className="mb-3">
                  <Form.Group controlId="proyectoId" as={Col} md="6">
                    <Form.Label className="form-label">Proyecto</Form.Label>
                    <Form.Select name="proyectoId" value={formData.proyectoId} onChange={handleChange}>
                      <option value="">-- Seleccione --</option>
                      {proyectos.map((p) => (
                          <option key={p.id} value={p.id}>{p.code} - {p.name}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                  <Form.Group controlId="version" as={Col} md="6">
                    <Form.Label className="form-label">Numero de Version</Form.Label>
                    <Form.Control type="text" name="version" placeholder="Ej: v2.1" value={formData.version} onChange={handleChange} />
                  </Form.Group>
                </Row>
                <Row className="mb-3">
                  <Form.Group controlId="fecha" as={Col} md="12">
                    <Form.Label className="form-label">Fecha</Form.Label>
                    <Form.Control type="date" name="fecha" value={formData.fecha} onChange={handleChange} />
                  </Form.Group>
                </Row>
                <Row className="mb-4">
                  <Form.Group controlId="comentario" as={Col} md="12">
                    <Form.Label className="form-label">Descripcion del Plano</Form.Label>
                    <Form.Control as="textarea" name="comentario" rows={3} placeholder="Detalle los cambios..." value={formData.comentario} onChange={handleChange} />
                  </Form.Group>
                </Row>
                <div className="d-flex gap-2 mt-4">
                  <button type="button" className="btn btn-dark boton-responsivo flex-grow-1" onClick={subirPlano} disabled={enviando}>
                    {enviando ? 'GUARDANDO...' : 'Cargar Plano'}
                  </button>
                </div>
              </Form>
            </div>
          </Col>
        </Row>
      </PaginaRol>
  );
};

export default Arquitecto;