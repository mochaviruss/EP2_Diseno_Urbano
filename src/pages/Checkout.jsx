import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Form, Button, Alert } from 'react-bootstrap';
import { obtenerMisProyectos, registrarPago } from '../data/api';

const Checkout = () => {
  const [proyectos, setProyectos] = useState([]);
  const [formData, setFormData] = useState({ proyectoId: '', nombre: '', correo: '', calle: '', comuna: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    obtenerMisProyectos()
        .then((data) => setProyectos(data || []))
        .catch(() => setProyectos([]));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.proyectoId || !formData.nombre.trim() || !/\S+@\S+\.\S+/.test(formData.correo) || !formData.calle.trim() || !formData.comuna.trim()) {
      navigate('/checkout/error', { state: formData });
      return;
    }

    setEnviando(true);
    try {
      const pagoCreado = await registrarPago({
        proyectoId: Number(formData.proyectoId),
        nombre: formData.nombre.trim(),
        correo: formData.correo.trim(),
        calle: formData.calle.trim(),
        comuna: formData.comuna.trim()
      });
      navigate('/checkout/exito', { state: { ...formData, monto: pagoCreado?.monto } });
    } catch (err) {
      setErrorMsg(err.message);
      navigate('/checkout/error', { state: { ...formData, errorBackend: err.message } });
    } finally {
      setEnviando(false);
    }
  };

  return (
      <Container className="mt-5 mb-5">
        <div className="tarjeta-panel shadow-sm">
          <div className="tarjeta-panel-encabezado">
            <h2>Checkout - Pagar Adelanto (10%)</h2>
          </div>

          {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Row className="mb-3">
              <Form.Group controlId="proyectoId" as={Col} md="12">
                <Form.Label className="form-label">Seleccionar Proyecto del Cliente</Form.Label>
                <Form.Select name="proyectoId" value={formData.proyectoId} onChange={handleChange} required>
                  <option value="">-- Seleccione su Proyecto --</option>
                  {proyectos.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} - {p.name} (Adelanto 10%: ${(Number(p.estimatedCost || 0) * 0.1).toLocaleString('es-CL')})
                      </option>
                  ))}
                </Form.Select>
              </Form.Group>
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
            <Button type="submit" className="btn btn-dark boton-responsivo" disabled={enviando}>
              {enviando ? 'PROCESANDO PAGO...' : 'Confirmar Pago de Adelanto'}
            </Button>
          </Form>
        </div>
      </Container>
  );
};

export default Checkout;