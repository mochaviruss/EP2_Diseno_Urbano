import { useEffect, useState } from 'react';
import { Form, Row, Col, Alert } from 'react-bootstrap';
import PaginaRol from '../components/PaginaRol';
import { getProyectos, crearEntregable } from '../data/api';

const Arquitecto = () => {
  const [formData, setFormData] = useState({ proyecto: '', version: '', fecha: '', comentario: '' });
  const [proyectos, setProyectos] = useState([]);
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getProyectos()
      .then((lista) => setProyectos(lista.filter((p) => p.status !== 'CANCELADO')))
      .catch((e) => setError(e.message));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const subirPlano = async () => {
    if (!formData.proyecto || !formData.version.trim() || !formData.fecha || !formData.comentario.trim()) {
      setError('Debe completar todos los campos obligatorios.');
      setMensaje(null);
      return;
    }
    try {
      await crearEntregable({
        proyectoId: Number(formData.proyecto),
        version: formData.version.trim(),
        fecha: formData.fecha,
        descripcion: formData.comentario.trim()
      });
      setError(null);
      setMensaje('Plano registrado exitosamente. Control de versiones actualizado.');
      setFormData({ proyecto: '', version: '', fecha: '', comentario: '' });
      setTimeout(() => setMensaje(null), 3000);
    } catch (e) {
      setMensaje(null);
      setError(e.message);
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
                <Form.Group controlId="proyecto" as={Col} md="6">
                  <Form.Label className="form-label">Proyecto</Form.Label>
                  <Form.Select name="proyecto" value={formData.proyecto} onChange={handleChange}>
                    <option value="">-- Seleccione --</option>
                    {proyectos.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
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
                  <Form.Label className="form-label">Comentario</Form.Label>
                  <Form.Control as="textarea" name="comentario" rows={3} placeholder="Detalle los cambios..." value={formData.comentario} onChange={handleChange} />
                </Form.Group>
              </Row>
              <div className="d-flex gap-2 mt-4">
                <button type="button" className="btn btn-dark boton-responsivo flex-grow-1" onClick={subirPlano}>Cargar Plano</button>
                <button type="button" className="btn btn-outline-dark boton-responsivo flex-grow-1" onClick={() => alert("Marcado 'En Revision'.")}>Marcar Tarea como En Revision</button>
              </div>
            </Form>
          </div>
        </Col>
      </Row>
    </PaginaRol>
  );
};
export default Arquitecto;
