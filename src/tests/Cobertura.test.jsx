import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';

import CarruselZoom from '../components/CarruselZoom';
import Header from '../components/Header';
import Login from '../components/Login';
import NotificationToast from '../components/NotificationToast';
import PaginaRol from '../components/PaginaRol';
import PanelAdmin from '../components/PanelAdmin';
import PanelCoordinacion from '../components/PanelCoordinacion';
import PanelDisenoGrafico from '../components/PanelDisenoGrafico';
import PanelEstructural from '../components/PanelEstructural';
import PortalCliente from '../components/PortalCliente';
import ProjectCard from '../components/ProjectCard';

import Admin from '../pages/Admin';
import Arquitecto from '../pages/Arquitecto';
import Categorias from '../pages/Categorias';
import Cliente from '../pages/Cliente';
import Coordinador from '../pages/Coordinador';
import Disenador from '../pages/Disenador';
import Ingeniero from '../pages/Ingeniero';
import ResultadoCompra from '../pages/ResultadoCompra';

import { initialProjects, getProjects, addProject, updateProject, deleteProject } from '../data/db';
import { crearPago } from '../data/api';

describe('Pruebas de Cobertura Completa (+85%) - Componentes, Páginas y Datos', () => {
  beforeEach(() => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    vi.spyOn(window, 'confirm').mockImplementation(() => true);
    window.scrollTo = vi.fn();
  });

  // 1. Base de datos (src/data/db.js -> 100%)
  it('1. Ejecuta el ciclo CRUD completo en db.js (addProject, updateProject, deleteProject)', async () => {
    const totalInicial = getProjects().length;
    const nuevo = await addProject({
      code: 'PR888',
      name: 'Proyecto Cobertura',
      startDate: '2026-10-25',
      lastDeliverable: 'N/A',
      status: 'PLANIFICADO',
      progress: 25,
      estimatedCost: '$50.000.000'
    });
    expect(getProjects().length).toBe(totalInicial + 1);

    await updateProject(nuevo.id, { ...nuevo, status: 'ENTREGADO', progress: 100 });
    const actualizado = getProjects().find((p) => p.id === nuevo.id);
    expect(actualizado.status).toBe('ENTREGADO');

    // Casos de ID inexistente para cubrir las ramas condicionales de db.js
    await updateProject('ID_INEXISTENTE', { status: 'CANCELADO' });
    await deleteProject('ID_INEXISTENTE');

    await deleteProject(nuevo.id);
    expect(getProjects().length).toBe(totalInicial);
  });

  // 2. CarruselZoom (src/components/CarruselZoom.jsx -> 100%)
  it('2. Abre y cierra el modal de zoom en CarruselZoom',() => {
    const imagenes = [{ src: '/img/banner1.jpg', titulo: 'Banner Test', texto: 'Texto Test' }];
    render(<CarruselZoom imagenes={imagenes} />);

    const btnAmpliar = screen.getByLabelText('Ampliar imagen: Banner Test');
    fireEvent.click(btnAmpliar);
    expect(screen.getByText('Cerrar')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Cerrar'));
  });

  // 3. Header, Login, NotificationToast y PaginaRol (-> 100%)
  it('3. Cubre botón REINICIAR VISTA en Header, error de Login vacío, NotificationToast y PaginaRol', () => {
    const onReset = vi.fn();
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <Header onReset={onReset} />
        <Login onSelectRole={() => {}} />
        <NotificationToast message="" />
        <NotificationToast message="Operación exitosa" type="success" onClose={onClose} />
        <NotificationToast message="Alerta de prueba" type="warning" onClose={onClose} />
        <PaginaRol titulo="Rol Test" subtitulo="Sub Test">
          <span>Contenido Hijo</span>
        </PaginaRol>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText('REINICIAR VISTA'));
    expect(onReset).toHaveBeenCalledTimes(1);

    // Enviar Login vacio para cubrir validacion de error y luego elegir opción para limpiar error
    fireEvent.click(screen.getByText('INGRESAR'));
    expect(screen.getByText('Debe seleccionar un perfil para acceder al sistema.')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'cliente' } });

    // Cerrar toast y cerrar sesión en PaginaRol
    fireEvent.click(screen.getAllByLabelText('Close')[0]);
    expect(onClose).toHaveBeenCalled();
    fireEvent.click(screen.getByText('CERRAR SESIÓN'));
  });

  // 4. PanelAdmin y PanelCoordinacion (-> 100%)
  it('4. Cubre acciones y estados vacíos en PanelAdmin y PanelCoordinacion', () => {
    const onEditar = vi.fn();
    const onEliminar = vi.fn();
    const { unmount } = render(
      <PanelAdmin projects={initialProjects} onEditar={onEditar} onEliminar={onEliminar} />
    );

    fireEvent.click(screen.getByText('EXPORTAR A EXCEL'));
    expect(window.alert).toHaveBeenCalledWith('Exportando consolidado de proyectos a Excel...');
    fireEvent.click(screen.getAllByText('Editar')[0]);
    expect(onEditar).toHaveBeenCalled();
    fireEvent.click(screen.getAllByText('Eliminar')[0]);
    expect(onEliminar).toHaveBeenCalled();
    unmount();

    render(
      <>
        <PanelAdmin projects={[]} />
        <PanelCoordinacion projects={initialProjects} />
        <PanelCoordinacion projects={[]} />
      </>
    );
    expect(screen.getByText('No hay registros de proyectos')).toBeInTheDocument();
    expect(screen.getByText('No hay tareas de coordinación')).toBeInTheDocument();
  });

  // 5. PanelDisenoGrafico y PanelEstructural envían a la API
  it('5. Cubre formularios, envío y errores en PanelDisenoGrafico y PanelEstructural', async () => {
    const onEnviar = vi.fn().mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('No se pueden subir entregables a un proyecto cancelado.'));
    const { unmount } = render(
      <>
        <PanelDisenoGrafico projects={initialProjects} onEnviar={onEnviar} />
        <PanelDisenoGrafico projects={[]} />
      </>
    );

    fireEvent.click(screen.getByText('SUBIR RECURSO VISUAL'));
    expect(window.alert).toHaveBeenCalledWith('Por favor complete todos los campos obligatorios.');
    fireEvent.change(screen.getByRole('combobox'), { target: { value: initialProjects[0].id } });
    fireEvent.change(screen.getByPlaceholderText(/Vista Axonométrica/i), { target: { value: 'Render Fachada' } });
    fireEvent.click(screen.getByText('SUBIR RECURSO VISUAL'));
    await waitFor(() => expect(window.alert).toHaveBeenCalledWith('Render "Render Fachada" asignado correctamente al proyecto.'));
    expect(onEnviar).toHaveBeenCalledWith(initialProjects[0].id, 'Render Fachada');
    fireEvent.change(screen.getByPlaceholderText(/Vista Axonométrica/i), { target: { value: 'Otro render' } });
    fireEvent.click(screen.getByText('SUBIR RECURSO VISUAL'));
    await waitFor(() => expect(window.alert).toHaveBeenCalledWith('No se pueden subir entregables a un proyecto cancelado.'));
    unmount();

    const onEnviarMemoria = vi.fn().mockResolvedValue({});
    render(
      <>
        <PanelEstructural projects={initialProjects} onEnviar={onEnviarMemoria} />
        <PanelEstructural projects={[]} />
      </>
    );

    fireEvent.click(screen.getByText('REGISTRAR INFORME TÉCNICO'));
    expect(window.alert).toHaveBeenCalledWith('Por favor complete la información técnica.');
    fireEvent.change(screen.getByRole('combobox'), { target: { value: initialProjects[0].id } });
    fireEvent.change(screen.getByPlaceholderText(/Detalle los coeficientes/i), { target: { value: 'Memoria Sísmica OK' } });
    fireEvent.click(screen.getByText('REGISTRAR INFORME TÉCNICO'));
    await waitFor(() => expect(window.alert).toHaveBeenCalledWith('Memoria de cálculo cargada para la revisión del proyecto.'));
  });

  // 6. PortalCliente con entregables
  it('6. Cubre buscador, historial y revisión de entregables en PortalCliente', async () => {
    const proyectosCliente = [
      { id: 1, name: 'Casa Habitacion Lote 4', status: 'PLANIFICADO', startDate: '2025-10-01', lastDeliverable: 'Plano 1.0', progress: 45 },
      { id: 2, name: 'Parque Urbano Las Rosas', status: 'ENTREGADO', startDate: null, lastDeliverable: 'N/A', progress: 100 },
    ];
    const entregables = [
      { id: 1, tipo: 'PLANO', version: '1.0', descripcion: 'Planta primer piso', estado: 'PENDIENTE', proyecto: { id: 1 } },
      { id: 2, tipo: 'RENDER', version: '1.0', descripcion: 'Vista fachada', estado: 'APELADO', observacion: 'Cambiar color', proyecto: { id: 2 } },
    ];
    const onRevisar = vi.fn().mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    render(<PortalCliente projects={proyectosCliente} entregables={entregables} onRevisar={onRevisar} />);

    expect(screen.getByText('(Cambiar color)')).toBeInTheDocument();
    expect(screen.getByText('No hay entregables pendientes de revisión.')).toBeInTheDocument();

    const observacion = screen.getByPlaceholderText('Escribe aquí tus observaciones...');
    fireEvent.change(observacion, { target: { value: 'Todo correcto' } });
    fireEvent.click(screen.getByText('APROBAR ENTREGABLE'));
    expect(onRevisar).toHaveBeenCalledWith(1, true, 'Todo correcto');
    await waitFor(() => expect(observacion.value).toBe(''));
    fireEvent.click(screen.getByText('ENVIAR APELACIÓN'));
    expect(onRevisar).toHaveBeenCalledWith(1, false, '');

    fireEvent.change(screen.getByPlaceholderText(/Buscar proyecto por nombre/i), { target: { value: 'TERMINO_SIN_RESULTADOS_999' } });
    expect(screen.getByText('No se encontraron proyectos')).toBeInTheDocument();
  });

  // 7. Páginas de Rol, Categorias, ProjectCard y ResultadoCompra
  it('7. Renderiza páginas de rol, filtra en Categorias y verifica ResultadoCompra sin estado', async () => {
    render(
      <MemoryRouter>
        <Categorias />
        <Coordinador />
        <ResultadoCompra exito={true} />
        <ProjectCard project={initialProjects[0]} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Planificados' }));
    fireEvent.click(screen.getByRole('button', { name: 'En Curso' }));
    expect(screen.getByText('No hay proyectos en esta categoria.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Entregados' }));
    fireEvent.click(screen.getByRole('button', { name: 'Todos' }));
    expect(screen.getByText('No hay un pago para mostrar.')).toBeInTheDocument();
    expect(await screen.findByText('Pedro Soto')).toBeInTheDocument();
  });

  // 8. Pagina Arquitecto.jsx sube el plano a la API
  it('8. Cubre el formulario de Arquitecto.jsx (validación, registro en la API y error del backend)', async () => {
    render(
      <MemoryRouter>
        <Arquitecto />
      </MemoryRouter>
    );

    await screen.findByRole('option', { name: 'Casa Habitacion Lote 4' });
    expect(screen.queryByRole('option', { name: 'Edificio Residencial Norte' })).not.toBeInTheDocument();
    const boton = screen.getByRole('button', { name: 'Cargar Plano' });
    fireEvent.click(boton);
    expect(screen.getByText('Debe completar todos los campos obligatorios.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Proyecto'), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText('Numero de Version'), { target: { value: 'v3.0' } });
    fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: '2026-10-25' } });
    fireEvent.change(screen.getByLabelText('Comentario'), { target: { value: 'Ajuste de cotas' } });
    fireEvent.click(boton);
    expect(await screen.findByText(/Plano registrado exitosamente/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Proyecto'), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText('Numero de Version'), { target: { value: 'v4.0' } });
    fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: '2026-10-26' } });
    fireEvent.change(screen.getByLabelText('Comentario'), { target: { value: 'Otra versión' } });
    fetch.mockRejectedValueOnce(new Error('Network Error'));
    fireEvent.click(boton);
    expect(await screen.findByText('No se pudo conectar con el servidor.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Marcar Tarea/i }));
    expect(window.alert).toHaveBeenCalledWith("Marcado 'En Revision'.");
  });

  // 10. Páginas Cliente, Disenador e Ingeniero conectadas a la API
  it('10. El cliente apela sin observación (error del backend) y luego aprueba', async () => {
    render(
      <MemoryRouter>
        <Cliente />
      </MemoryRouter>
    );
    fireEvent.click(await screen.findByText('ENVIAR APELACIÓN'));
    expect(await screen.findByText('Debe escribir una observación para apelar.')).toBeInTheDocument();
    fireEvent.click(screen.getByText('APROBAR ENTREGABLE'));
    expect(await screen.findByText('Entregable aprobado exitosamente.')).toBeInTheDocument();
  });

  it('11. Diseñador e Ingeniero envían sus entregables a la API', async () => {
    const { unmount } = render(<MemoryRouter><Disenador /></MemoryRouter>);
    await screen.findByRole('option', { name: 'Casa Habitacion Lote 4' });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '1' } });
    fireEvent.change(screen.getByPlaceholderText(/Vista Axonométrica/i), { target: { value: 'Render 3D' } });
    fireEvent.click(screen.getByText('SUBIR RECURSO VISUAL'));
    await waitFor(() => expect(window.alert).toHaveBeenCalledWith('Render "Render 3D" asignado correctamente al proyecto.'));
    unmount();

    render(<MemoryRouter><Ingeniero /></MemoryRouter>);
    await screen.findByRole('option', { name: 'Parque Urbano Las Rosas' });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '2' } });
    fireEvent.change(screen.getByPlaceholderText(/Detalle los coeficientes/i), { target: { value: 'Memoria OK' } });
    fireEvent.click(screen.getByText('REGISTRAR INFORME TÉCNICO'));
    await waitFor(() => expect(window.alert).toHaveBeenCalledWith('Memoria de cálculo cargada para la revisión del proyecto.'));
  });

  // 9. Pagina Admin.jsx (-> 95%+)
  it('9. Cubre el flujo CRUD completo en la página Admin.jsx (validar vacío, crear, editar, cancelar y eliminar)', async () => {
    render(
      <MemoryRouter>
        <Admin />
      </MemoryRouter>
    );

    // 1) Enviar formulario con espacios en blanco -> activa validación de campos obligatorios
    fireEvent.change(screen.getByLabelText('Codigo'), { target: { value: '   ' } });
    fireEvent.change(screen.getByLabelText('Nombre del Proyecto'), { target: { value: '   ' } });
    fireEvent.change(screen.getByLabelText('Fecha de Inicio'), { target: { value: '2026-10-25' } });
    fireEvent.change(screen.getByLabelText('Costo Estimado'), { target: { value: '   ' } });
    fireEvent.click(screen.getByText('Guardar Proyecto'));
    expect(screen.getByText(/Complete los campos obligatorios/i)).toBeInTheDocument();

    // 2) Crear un proyecto nuevo válido (PR777)
    fireEvent.change(screen.getByLabelText('Codigo'), { target: { value: 'PR777' } });
    fireEvent.change(screen.getByLabelText('Nombre del Proyecto'), { target: { value: 'Torre Mirador Sur' } });
    fireEvent.change(screen.getByLabelText('Fecha de Inicio'), { target: { value: '2026-10-25' } });
    fireEvent.change(screen.getByLabelText('Avance (%)'), { target: { value: '50' } });
    fireEvent.change(screen.getByLabelText('Costo Estimado'), { target: { value: '1000000' } });
    await screen.findByRole('option', { name: 'Ana Rojas' });
    fireEvent.change(screen.getByLabelText('Cliente'), { target: { value: '2' } });
    fireEvent.click(screen.getByText('Guardar Proyecto'));
    expect(await screen.findByText('Torre Mirador Sur')).toBeInTheDocument();
    expect(within(screen.getByText('Torre Mirador Sur').closest('tr')).getByText('Ana Rojas')).toBeInTheDocument();

    // 3) Editar un proyecto existente y actualizarlo
    fireEvent.click(screen.getAllByText('Editar')[0]);
    fireEvent.change(screen.getByLabelText('Nombre del Proyecto'), { target: { value: 'Proyecto Editado OK' } });
    fireEvent.click(screen.getByText('Actualizar Proyecto'));
    expect(await screen.findByText('Proyecto Editado OK')).toBeInTheDocument();

    // 4) Abrir modo edición y probar el botón Cancelar
    fireEvent.click(screen.getAllByText('Editar')[0]);
    fireEvent.click(screen.getByText('Cancelar'));
    expect(screen.getByText('Guardar Proyecto')).toBeInTheDocument();

    // 5) Eliminar el proyecto recien creado
    const botonesEliminar = screen.getAllByText('Eliminar');
    fireEvent.click(botonesEliminar[botonesEliminar.length - 1]);
    await waitFor(() => expect(screen.queryByText('Torre Mirador Sur')).not.toBeInTheDocument());
  });

  // 12. Admin muestra los errores que responde el backend
  it('12. Admin muestra el error del backend al intentar eliminar un proyecto con pagos', async () => {
    await crearPago({ proyectoId: 1, nombre: 'Ana Rojas', correo: 'ana@correo.cl', calle: 'Av. Central 123', comuna: 'Maipu' });
    render(
      <MemoryRouter>
        <Admin />
      </MemoryRouter>
    );

    const fila = (await screen.findByText('PR001')).closest('tr');
    fireEvent.click(within(fila).getByText('Eliminar'));
    expect(await screen.findByText('No se puede eliminar un proyecto con pagos registrados.')).toBeInTheDocument();
  });
});
