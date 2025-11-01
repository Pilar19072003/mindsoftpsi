// Initialize the patients page when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const addPatientBtn = document.getElementById('add-patient-btn');
    const patientFormContainer = document.getElementById('patient-form-container');
    const patientForm = document.getElementById('patient-form');
    const cancelEditBtn = document.getElementById('cancel-edit');
    const searchInput = document.getElementById('search-patient');
    const filterStatus = document.getElementById('filter-status');
    const patientsList = document.getElementById('patients-list');
    const prevPageBtn = document.getElementById('prev-page');
    const nextPageBtn = document.getElementById('next-page');
    const pageInfo = document.getElementById('page-info');
    const deleteModal = document.getElementById('delete-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const cancelDeleteBtn = document.getElementById('cancel-delete');
    const confirmDeleteBtn = document.getElementById('confirm-delete');

    // State
    let patients = [];
    let filteredPatients = [];
    let currentPage = 1;
    const patientsPerPage = 5;
    let patientToDelete = null;

    // Event Listeners
    addPatientBtn.addEventListener('click', showAddPatientForm);
    patientForm.addEventListener('submit', handlePatientSubmit);
    cancelEditBtn.addEventListener('click', hidePatientForm);
    searchInput.addEventListener('input', filterPatients);
    filterStatus.addEventListener('change', filterPatients);
    prevPageBtn.addEventListener('click', goToPreviousPage);
    nextPageBtn.addEventListener('click', goToNextPage);
    closeModalBtn.addEventListener('click', closeDeleteModal);
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    confirmDeleteBtn.addEventListener('click', confirmDeletePatient);

    // Initialize the page
    loadPatients();

    /**
     * Loads patients from localStorage or initializes with sample data
     */
    function loadPatients() {
        // Try to load patients from localStorage
        const savedPatients = app.loadData('pacientes');
        
        if (savedPatients.length > 0) {
            patients = savedPatients;
        } else {
            // Sample data if no data exists
            patients = [
                {
                    id: 1,
                    nombre: 'Ana Torres',
                    edad: 29,
                    genero: 'femenino',
                    email: 'ana.torres@example.com',
                    telefono: '3001234567',
                    direccion: 'Calle 123 #45-67',
                    diagnostico: 'Ansiedad generalizada',
                    fechaIngreso: '2025-01-15',
                    proximaCita: '2025-11-15T10:00',
                    notas: 'Paciente responde bien a la terapia cognitivo-conductual.',
                    estado: 'activo',
                    fechaCreacion: new Date().toISOString()
                },
                {
                    id: 2,
                    nombre: 'Luis Gómez',
                    edad: 34,
                    genero: 'masculino',
                    email: 'luis.gomez@example.com',
                    telefono: '3102345678',
                    direccion: 'Avenida 8 #12-34',
                    diagnostico: 'Depresión mayor',
                    fechaIngreso: '2025-02-20',
                    proximaCita: '2025-11-20T11:30',
                    notas: 'En tratamiento farmacológico. Mejoría en el estado de ánimo.',
                    estado: 'activo',
                    fechaCreacion: new Date().toISOString()
                }
            ];
            
            // Save the sample data
            app.saveData('pacientes', patients);
        }
        
        // Initialize filtered patients and render
        filterPatients();
    }

    /**
     * Renders the patients table based on current filters and pagination
     */
    function renderPatients() {
        // Clear the table
        patientsList.innerHTML = '';
        
        // Calculate pagination
        const startIndex = (currentPage - 1) * patientsPerPage;
        const endIndex = Math.min(startIndex + patientsPerPage, filteredPatients.length);
        const paginatedPatients = filteredPatients.slice(startIndex, endIndex);
        
        if (paginatedPatients.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td colspan="7" class="no-data">
                    No se encontraron pacientes que coincidan con los criterios de búsqueda.
                </td>
            `;
            patientsList.appendChild(row);
            return;
        }
        
        // Add patient rows
        paginatedPatients.forEach(patient => {
            const row = document.createElement('tr');
            const nextAppointment = patient.proximaCita 
                ? new Date(patient.proximaCita).toLocaleString('es-ES', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                })
                : 'No programada';
            
            row.innerHTML = `
                <td>${patient.id}</td>
                <td>${patient.nombre}</td>
                <td>${patient.edad} años</td>
                <td>${patient.diagnostico}</td>
                <td>${nextAppointment}</td>
                <td>
                    <span class="status-badge ${patient.estado}">
                        ${patient.estado === 'activo' ? 'Activo' : 'Inactivo'}
                    </span>
                </td>
                <td class="actions">
                    <button class="btn-icon" onclick="editPatient(${patient.id})" title="Editar">
                        <span class="material-icons">edit</span>
                    </button>
                    <button class="btn-icon danger" onclick="deletePatient(${patient.id})" title="Eliminar">
                        <span class="material-icons">delete</span>
                    </button>
                    <button class="btn-icon" onclick="viewPatient(${patient.id})" title="Ver detalles">
                        <span class="material-icons">visibility</span>
                    </button>
                </td>
            `;
            
            patientsList.appendChild(row);
        });
        
        // Update pagination controls
        updatePagination();
    }

    /**
     * Filters patients based on search input and status filter
     */
    function filterPatients() {
        const searchTerm = searchInput.value.toLowerCase();
        const statusFilter = filterStatus.value;
        
        filteredPatients = patients.filter(patient => {
            const matchesSearch = 
                patient.nombre.toLowerCase().includes(searchTerm) ||
                patient.diagnostico.toLowerCase().includes(searchTerm) ||
                patient.id.toString().includes(searchTerm);
                
            const matchesStatus = statusFilter === '' || patient.estado === statusFilter;
            
            return matchesSearch && matchesStatus;
        });
        
        // Reset to first page when filtering
        currentPage = 1;
        
        // Re-render the table
        renderPatients();
    }

    /**
     * Updates pagination controls
     */
    function updatePagination() {
        const totalPages = Math.ceil(filteredPatients.length / patientsPerPage);
        
        // Update page info
        pageInfo.textContent = `Página ${currentPage} de ${Math.max(1, totalPages)}`;
        
        // Update button states
        prevPageBtn.disabled = currentPage === 1;
        nextPageBtn.disabled = currentPage >= totalPages || totalPages === 0;
    }

    /**
     * Navigates to the previous page
     */
    function goToPreviousPage() {
        if (currentPage > 1) {
            currentPage--;
            renderPatients();
        }
    }

    /**
     * Navigates to the next page
     */
    function goToNextPage() {
        const totalPages = Math.ceil(filteredPatients.length / patientsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderPatients();
        }
    }

    /**
     * Shows the add patient form
     */
    function showAddPatientForm() {
        document.getElementById('form-title').textContent = 'Nuevo Paciente';
        patientForm.reset();
        document.getElementById('patient-id').value = '';
        patientFormContainer.style.display = 'block';
        
        // Set default values
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('fecha-ingreso').value = today;
        
        // Scroll to form
        patientFormContainer.scrollIntoView({ behavior: 'smooth' });
    }

    /**
     * Hides the patient form
     */
    function hidePatientForm() {
        patientFormContainer.style.display = 'none';
    }

    /**
     * Handles form submission for adding/editing a patient
     * @param {Event} e - The form submission event
     */
    function handlePatientSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(patientForm);
        const patientData = Object.fromEntries(formData.entries());
        
        // Validate required fields
        if (!patientData.nombre || !patientData.edad || !patientData.diagnostico) {
            app.showNotification('Por favor complete todos los campos requeridos', 'error');
            return;
        }
        
        // Create or update patient
        if (patientData.id) {
            // Update existing patient
            const index = patients.findIndex(p => p.id === parseInt(patientData.id));
            if (index !== -1) {
                // Preserve existing data not in the form
                const updatedPatient = {
                    ...patients[index],
                    ...patientData,
                    id: parseInt(patientData.id),
                    edad: parseInt(patientData.edad),
                    estado: patientData.estado || 'activo',
                    fechaActualizacion: new Date().toISOString()
                };
                
                patients[index] = updatedPatient;
                app.showNotification('Paciente actualizado correctamente', 'success');
            }
        } else {
            // Create new patient
            const newPatient = {
                ...patientData,
                id: patients.length > 0 ? Math.max(...patients.map(p => p.id)) + 1 : 1,
                edad: parseInt(patientData.edad),
                estado: 'activo',
                fechaCreacion: new Date().toISOString()
            };
            
            patients.push(newPatient);
            app.showNotification('Paciente agregado correctamente', 'success');
        }
        
        // Save to localStorage
        app.saveData('pacientes', patients);
        
        // Update the UI
        filterPatients();
        hidePatientForm();
        
        // Update dashboard data
        updateDashboardData();
    }

    /**
     * Updates the dashboard data after patient changes
     */
    function updateDashboardData() {
        const dashboardData = app.loadData('dashboardData', {
            pacientesActivos: 0,
            sesionesHoy: 0,
            reportesPendientes: 0
        });
        
        // Update active patients count
        dashboardData.pacientesActivos = patients.filter(p => p.estado === 'activo').length;
        
        // Update today's sessions count
        const today = new Date().toISOString().split('T')[0];
        dashboardData.sesionesHoy = patients.filter(p => {
            return p.proximaCita && p.proximaCita.startsWith(today);
        }).length;
        
        // Save updated dashboard data
        app.saveData('dashboardData', dashboardData);
    }

    /**
     * Opens the delete confirmation modal
     * @param {number} patientId - The ID of the patient to delete
     */
    window.deletePatient = function(patientId) {
        patientToDelete = patientId;
        deleteModal.style.display = 'flex';
    };

    /**
     * Closes the delete confirmation modal
     */
    function closeDeleteModal() {
        deleteModal.style.display = 'none';
        patientToDelete = null;
    }

    /**
     * Confirms and processes the patient deletion
     */
    function confirmDeletePatient() {
        if (!patientToDelete) {
            closeDeleteModal();
            return;
        }
        
        const patientIndex = patients.findIndex(p => p.id === patientToDelete);
        
        if (patientIndex !== -1) {
            // In a real app, you might want to soft delete by setting a flag
            patients.splice(patientIndex, 1);
            
            // Save to localStorage
            app.saveData('pacientes', patients);
            
            // Update the UI
            filterPatients();
            closeDeleteModal();
            
            // Show success message
            app.showNotification('Paciente eliminado correctamente', 'success');
            
            // Update dashboard data
            updateDashboardData();
        } else {
            app.showNotification('No se pudo encontrar el paciente', 'error');
            closeDeleteModal();
        }
    }

    /**
     * Loads a patient's data into the form for editing
     * @param {number} patientId - The ID of the patient to edit
     */
    window.editPatient = function(patientId) {
        const patient = patients.find(p => p.id === patientId);
        
        if (patient) {
            document.getElementById('form-title').textContent = 'Editar Paciente';
            
            // Set form values
            Object.keys(patient).forEach(key => {
                const input = document.getElementById(key);
                if (input) {
                    input.value = patient[key];
                }
            });
            
            // Show the form
            patientFormContainer.style.display = 'block';
            patientFormContainer.scrollIntoView({ behavior: 'smooth' });
        } else {
            app.showNotification('No se pudo cargar el paciente', 'error');
        }
    };

    /**
     * Views a patient's details (placeholder for future implementation)
     * @param {number} patientId - The ID of the patient to view
     */
    window.viewPatient = function(patientId) {
        // In a real app, this would navigate to a patient detail page
        // For now, we'll just show a notification
        const patient = patients.find(p => p.id === patientId);
        if (patient) {
            app.showNotification(`Viendo detalles de ${patient.nombre}`, 'info');
        }
    };

    // Make functions available globally for inline event handlers
    window.editPatient = window.editPatient.bind(this);
    window.deletePatient = window.deletePatient.bind(this);
    window.viewPatient = window.viewPatient.bind(this);
});
