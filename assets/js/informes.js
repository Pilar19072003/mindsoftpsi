// Initialize the reports page when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Load report data
    loadReportData();
});

/**
 * Loads report data from the JSON file
 */
async function loadReportData() {
    try {
        // In a real app, this would be an API call
        // For now, we'll use a local JSON file
        const response = await fetch('assets/data/informes.json');
        if (!response.ok) {
            throw new Error('No se pudo cargar la información de informes');
        }
        
        const reportData = await response.json();
        
        // Update stats cards
        document.getElementById('stats-pacientes-activos').textContent = reportData.pacientesActivos || 0;
        document.getElementById('stats-sesiones-hoy').textContent = reportData.sesionesHoy || 0;
        document.getElementById('stats-reportes-pendientes').textContent = reportData.reportesPendientes || 0;
        
        // Initialize charts
        initMonthlyProgressChart(reportData.progresoMensual || []);
        initDiagnosisChart(reportData.distribucionDiagnosticos || []);
        
    } catch (error) {
        console.error('Error al cargar los informes:', error);
        app.showNotification('Error al cargar los informes', 'error');
    }
}

/**
 * Initializes the monthly progress chart
 * @param {Array} progressData - Array of monthly progress data
 */
function initMonthlyProgressChart(progressData) {
    const ctx = document.getElementById('monthlyProgressChart').getContext('2d');
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    
    // Use the data from the JSON or default to some sample data
    const data = progressData.length > 0 ? progressData : [5, 8, 10, 7, 12, 15, 18, 20, 17, 15, 18, 20];
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: months.slice(0, data.length),
            datasets: [{
                label: 'Pacientes Activos',
                data: data,
                backgroundColor: 'rgba(94, 114, 228, 0.1)',
                borderColor: 'rgba(94, 114, 228, 1)',
                borderWidth: 2,
                pointBackgroundColor: 'rgba(94, 114, 228, 1)',
                pointBorderColor: '#fff',
                pointHoverRadius: 5,
                pointHoverBackgroundColor: 'rgba(94, 114, 228, 1)',
                pointHoverBorderColor: '#fff',
                pointHitRadius: 10,
                pointBorderWidth: 2,
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 14
                    },
                    callbacks: {
                        label: function(context) {
                            return ` ${context.parsed.y} pacientes`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 5
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

/**
 * Initializes the diagnosis distribution chart
 * @param {Array} diagnosisData - Array of diagnosis distribution data
 */
function initDiagnosisChart(diagnosisData) {
    const ctx = document.getElementById('diagnosisChart').getContext('2d');
    
    // Default data if none provided
    const defaultData = [
        { diagnostico: 'Ansiedad', cantidad: 8 },
        { diagnostico: 'Depresión', cantidad: 5 },
        { diagnostico: 'Estrés', cantidad: 6 },
        { diagnostico: 'Trastorno del sueño', cantidad: 3 },
        { diagnostico: 'Otros', cantidad: 2 }
    ];
    
    const data = diagnosisData.length > 0 ? diagnosisData : defaultData;
    
    // Extract labels and values
    const labels = data.map(item => item.diagnostico);
    const values = data.map(item => item.cantidad);
    
    // Generate colors based on the number of items
    const backgroundColors = generateColors(data.length, 0.7);
    const borderColors = generateColors(data.length, 1);
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: backgroundColors,
                borderColor: borderColors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        boxWidth: 12,
                        padding: 15
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '65%',
            animation: {
                animateScale: true,
                animateRotate: true
            }
        }
    });
}

/**
 * Generates an array of colors for charts
 * @param {number} count - Number of colors to generate
 * @param {number} opacity - Opacity value (0-1)
 * @returns {Array} Array of rgba color strings
 */
function generateColors(count, opacity = 1) {
    const colors = [
        'rgba(94, 114, 228, {opacity})',
        'rgba(130, 94, 228, {opacity})',
        'rgba(228, 94, 195, {opacity})',
        'rgba(228, 94, 94, {opacity})',
        'rgba(228, 170, 94, {opacity})',
        'rgba(94, 228, 145, {opacity})',
        'rgba(94, 207, 228, {opacity})',
        'rgba(94, 114, 228, {opacity})',
        'rgba(130, 94, 228, {opacity})',
        'rgba(228, 94, 195, {opacity})'
    ];
    
    return colors
        .slice(0, count)
        .map(color => color.replace('{opacity}', opacity));
}
