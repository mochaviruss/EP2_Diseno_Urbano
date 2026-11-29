import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Form, Button, Alert } from 'react-bootstrap';
import { getMisProyectos, crearPago } from '../data/api';

const Checkout = () => {
  const [formData, setFormData] = useState({
    proyectoId: '',
    nombre: localStorage.getItem('usuarioNombre') || '',
    correo: localStorage.getItem('usuarioEmail') || '',
    calle: '',
    comuna: ''
  });
  const [proyectos, setProyectos] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    getMisProyectos()
      .then((lista) => setProyectos(lista.filter((p) => p.status !== 'CANCELADO')))
      .catch((e) => setError(e.message));
  }, []);

  const seleccionado = proyectos.find((p) => p.id === Number(formData.proyectoId));

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valido = formData.proyectoId && formData.nombre.trim() && /\S+@\S+\.\S+/.test(formData.correo) && formData.calle.trim() && formData.comuna.trim();
    if (!valido) {
      navigate('/checkout/error', { state: formData });
      return;
    }
    try {
      const pago = await crearPago({ ...formData, proyectoId: Number(formData.proyectoId) });
      navigate('/checkout/exito', { state: pago });
    } catch (err) {
      navigate('/checkout/error', { state: { ...formData, mensaje: err.message } });
    }
  };

  return (
    <Container className="mt-5 mb-5">
      <div className="tarjeta-panel shadow-sm">
        <div className="tarjeta-panel-encabezado">
          <h2>Checkout - Pagar Adelanto</h2>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Row className="mb-3">
            <Form.Group controlId="proyectoId" as={Col} md="8">
              <Form.Label className="form-label">Proyecto</Form.Label>
              <Form.Select name="proyectoId" value={formData.proyectoId} onChange={handleChange} required>
                <option value="">-- Seleccione su proyecto --</option>
                {proyectos.map((p) => (
                  <option key={p.id} value={p.id}>{p.code} - {p.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Col md="4" className="d-flex align-items-end">
              {seleccionado && (
                <p className="mb-2"><strong>Adelanto (10%):</strong> ${(seleccionado.estimatedCost * 0.1).toLocaleString('es-CL')}</p>
              )}
            </Col>
          </Row>
          <Row className="mb-3">
            <Form.Group controlId="nombre" as={Col} md="6">
              <Form.Label className="form-label">Nombre Cliente</Form.Label>
              <Form.Control type="text" name="nombre" value={formData.nombre} onChange={handleChange} required />
            </Form.Group>
            <Form.Group controlId="correo" as={Col} md="6">
              <Form.Label className="form-label">Correo</Form.Label>
              <Form.Control type="email" name="correo" value={formData.correo} onChange={handleChange} required />
            </Form.Group>
          </Row>
          <Row className="mb-4">
            <Form.Group controlId="calle" as={Col} md="8">
              <Form.Label className="form-label">Direccion del Proyecto</Form.Label>
              <Form.Control type="text" name="calle" placeholder="Ej. Av. Siempreviva 742" value={formData.calle} onChange={handleChange} required />
            </Form.Group>
            <Form.Group controlId="comuna" as={Col} md="4">
              <Form.Label className="form-label">Comuna</Form.Label>
              <Form.Control type="text" name="comuna" value={formData.comuna} onChange={handleChange} required />
            </Form.Group>
          </Row>
          <Button type="submit" className="btn btn-dark boton-responsivo">Pagar Adelanto</Button>
        </Form>
      </div>
    </Container>
  );
};
export default Checkout;
