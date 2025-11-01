// Initialize dashboard when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Load and display dashboard data
    loadDashboardData();
    
    // Load upcoming appointments
    loadUpcomingAppointments();
});

/**
 * Loads and displays the dashboard data
 */
function loadDashboardData() {
    // In a real app, this would be an API call
    // For now, we'll use the data from localStorage or default data
    const dashboardData = app.loadData('dashboardData', {
        pacientesActivos: 0,
        sesionesHoy: 0,
        reportesPendientes: 0
    });
    
    // Update the UI with the loaded data
    document.getElementById('pacientes-activos').textContent = dashboardData.pacientesActivos;
    document.getElementById('sesiones-hoy').textContent = dashboardData.sesionesHoy;
    document.getElementById('reportes-pendientes').textContent = dashboardData.reportesPendientes;
    
    // If we don't have data in localStorage, initialize with some sample data
    if (dashboardData.pacientesActivos === 0) {
        // This would be replaced with actual data loading in a real app
        const pacientes = app.loadData('pacientes', [
            { id: 1, nombre: "Ana Torres", edad: 29, diagnostico: "Ansiedad", proximaCita: "2025-11-15" },
            { id: 2, nombre: "Luis Gómez", edad: 34, diagnostico: "Depresión", proximaCita: "2025-11-20" }
        ]);
        
        const today = new Date().toISOString().split('T')[0];
        const sesionesHoy = pacientes.filter(p => p.proximaCita === today).length;
        
        // Update the dashboard data
        const updatedData = {
            pacientesActivos: pacientes.length,
            sesionesHoy: sesionesHoy,
            reportesPendientes: 5 // Default value
        };
        
        // Save the updated data
        app.saveData('dashboardData', updatedData);
        
        // Update the UI
        document.getElementById('pacientes-activos').textContent = updatedData.pacientesActivos;
        document.getElementById('sesiones-hoy').textContent = updatedData.sesionesHoy;
        document.getElementById('reportes-pendientes').textContent = updatedData.reportesPendientes;
    }
}

/**
 * Loads and displays upcoming appointments
 */
function loadUpcomingAppointments() {
    const pacientes = app.loadData('pacientes', [
        { id: 1, nombre: "Ana Torres", edad: 29, diagnostico: "Ansiedad", proximaCita: "2025-11-15" },
        { id: 2, nombre: "Luis Gómez", edad: 34, diagnostico: "Depresión", proximaCita: "2025-11-20" }
    ]);
    
    const container = document.getElementById('proximas-citas');
    if (!container) return;
    
    // Clear existing content
    container.innerHTML = '';
    
    // Sort appointments by date
    const sortedPacientes = [...pacientes].sort((a, b) => 
        new Date(a.proximaCita) - new Date(b.proximaCita)
    );
    
    // Get today's date for comparison
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Filter out past appointments and limit to next 5
    const upcomingAppointments = sortedPacientes
        .filter(paciente => {
            const appointmentDate = new Date(paciente.proximaCita);
            appointmentDate.setHours(0, 0, 0, 0);
            return appointmentDate >= today;
        })
        .slice(0, 5);
    
    if (upcomingAppointments.length === 0) {
        container.innerHTML = '<p class="no-data">No hay citas programadas.</p>';
        return;
    }
    
    // Create appointment items
    upcomingAppointments.forEach(paciente => {
        const appointmentDate = new Date(paciente.proximaCita);
        const day = appointmentDate.getDate().toString().padStart(2, '0');
        const month = (appointmentDate.getMonth() + 1).toString().padStart(2, '0');
        const year = appointmentDate.getFullYear();
        const formattedDate = `${day}/${month}/${year}`;
        
        const appointmentElement = document.createElement('div');
        appointmentElement.className = 'activity-item';
        appointmentElement.innerHTML = `
            <div class="activity-icon">
                <span class="material-icons">event</span>
            </div>
            <div class="activity-details">
                <h4>${paciente.nombre}</h4>
                <p>${paciente.diagnostico}</p>
            </div>
            <div class="activity-date">
                <span>${formattedDate}</span>
            </div>
        `;
        
        container.appendChild(appointmentElement);
    });
}
