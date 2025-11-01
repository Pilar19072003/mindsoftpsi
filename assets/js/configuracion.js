// Initialize the settings page when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const themeOptions = document.querySelectorAll('input[name="theme"]');
    const appSettingsForm = document.getElementById('app-settings-form');
    const userProfileForm = document.getElementById('user-profile-form');
    const changePasswordBtn = document.getElementById('change-password');
    const passwordModal = document.getElementById('password-modal');
    const closePasswordModal = document.getElementById('close-password-modal');
    const cancelPasswordBtn = document.getElementById('cancel-password');
    const changePasswordForm = document.getElementById('change-password-form');
    const exportDataBtn = document.getElementById('export-data');
    const deleteAccountBtn = document.getElementById('delete-account');

    // Load saved settings
    loadSettings();

    // Event Listeners
    themeOptions.forEach(option => {
        option.addEventListener('change', handleThemeChange);
    });

    if (appSettingsForm) {
        appSettingsForm.addEventListener('submit', saveAppSettings);
    }

    if (userProfileForm) {
        userProfileForm.addEventListener('submit', saveUserProfile);
    }

    if (changePasswordBtn) {
        changePasswordBtn.addEventListener('click', () => {
            passwordModal.style.display = 'flex';
        });
    }

    if (closePasswordModal) {
        closePasswordModal.addEventListener('click', () => {
            passwordModal.style.display = 'none';
        });
    }

    if (cancelPasswordBtn) {
        cancelPasswordBtn.addEventListener('click', () => {
            passwordModal.style.display = 'none';
        });
    }

    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', handlePasswordChange);
    }

    if (exportDataBtn) {
        exportDataBtn.addEventListener('click', exportUserData);
    }

    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener('click', confirmAccountDeletion);
    }

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === passwordModal) {
            passwordModal.style.display = 'none';
        }
    });

    /**
     * Loads saved settings from localStorage
     */
    function loadSettings() {
        // Load theme preference
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.body.className = `${savedTheme}-theme`;
        
        // Check the appropriate radio button
        const themeRadio = document.getElementById(`${savedTheme}-theme-option`);
        if (themeRadio) {
            themeRadio.checked = true;
        }
        
        // Load notification preference
        const notificationsEnabled = localStorage.getItem('notifications') !== 'false'; // Default to true
        document.getElementById('notifications').checked = notificationsEnabled;
        
        // Load language preference
        const language = localStorage.getItem('language') || 'es';
        const languageSelect = document.getElementById('language');
        if (languageSelect) {
            languageSelect.value = language;
        }
        
        // Load user profile data
        const userProfile = JSON.parse(localStorage.getItem('userProfile')) || {
            firstName: 'Pilar',
            lastName: 'Guayara',
            email: 'pilar.guayara@example.com',
            phone: '+57 300 123 4567',
            specialty: 'Psicología Clínica'
        };
        
        document.getElementById('first-name').value = userProfile.firstName;
        document.getElementById('last-name').value = userProfile.lastName;
        document.getElementById('email').value = userProfile.email;
        document.getElementById('phone').value = userProfile.phone;
        document.getElementById('specialty').value = userProfile.specialty;
    }

    /**
     * Handles theme change
     * @param {Event} e - The change event
     */
    function handleThemeChange(e) {
        const theme = e.target.value;
        document.body.className = `${theme}-theme`;
        localStorage.setItem('theme', theme);
    }

    /**
     * Saves application settings
     * @param {Event} e - The form submission event
     */
    function saveAppSettings(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(appSettingsForm);
        const settings = {
            theme: formData.get('theme') || 'light',
            notifications: document.getElementById('notifications').checked,
            language: formData.get('language') || 'es'
        };
        
        // Save to localStorage
        localStorage.setItem('theme', settings.theme);
        localStorage.setItem('notifications', settings.notifications);
        localStorage.setItem('language', settings.language);
        
        // Apply theme immediately
        document.body.className = `${settings.theme}-theme`;
        
        app.showNotification('Configuración guardada correctamente', 'success');
    }

    /**
     * Saves user profile information
     * @param {Event} e - The form submission event
     */
    function saveUserProfile(e) {
        e.preventDefault();
        
        const userProfile = {
            firstName: document.getElementById('first-name').value.trim(),
            lastName: document.getElementById('last-name').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            specialty: document.getElementById('specialty').value.trim()
        };
        
        // Basic validation
        if (!userProfile.firstName || !userProfile.lastName || !userProfile.email) {
            app.showNotification('Por favor complete los campos requeridos', 'error');
            return;
        }
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(userProfile.email)) {
            app.showNotification('Por favor ingrese un correo electrónico válido', 'error');
            return;
        }
        
        // Save to localStorage
        localStorage.setItem('userProfile', JSON.stringify(userProfile));
        
        app.showNotification('Perfil actualizado correctamente', 'success');
    }

    /**
     * Handles password change form submission
     * @param {Event} e - The form submission event
     */
    function handlePasswordChange(e) {
        e.preventDefault();
        
        const currentPassword = document.getElementById('current-password').value;
        const newPassword = document.getElementById('new-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        
        // Basic validation
        if (!currentPassword || !newPassword || !confirmPassword) {
            app.showNotification('Por favor complete todos los campos', 'error');
            return;
        }
        
        if (newPassword !== confirmPassword) {
            app.showNotification('Las contraseñas no coinciden', 'error');
            return;
        }
        
        if (newPassword.length < 8) {
            app.showNotification('La nueva contraseña debe tener al menos 8 caracteres', 'error');
            return;
        }
        
        // In a real app, you would verify the current password with the server
        // and then update it if the verification passes
        
        // For demo purposes, we'll just show a success message
        app.showNotification('Contraseña actualizada correctamente', 'success');
        
        // Reset form and close modal
        changePasswordForm.reset();
        passwordModal.style.display = 'none';
    }

    /**
     * Exports user data as a JSON file
     */
    function exportUserData() {
        // Get all user data from localStorage
        const userData = {
            userProfile: JSON.parse(localStorage.getItem('userProfile') || '{}'),
            settings: {
                theme: localStorage.getItem('theme') || 'light',
                notifications: localStorage.getItem('notifications') !== 'false',
                language: localStorage.getItem('language') || 'es'
            },
            // In a real app, you would include other relevant data
            patients: JSON.parse(localStorage.getItem('pacientes') || '[]')
        };
        
        // Create a blob with the data
        const dataStr = JSON.stringify(userData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        // Create a download link
        const downloadLink = document.createElement('a');
        downloadLink.href = URL.createObjectURL(dataBlob);
        downloadLink.download = `mindsoftpsi_export_${new Date().toISOString().split('T')[0]}.json`;
        
        // Trigger download
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        
        app.showNotification('Datos exportados correctamente', 'success');
    }

    /**
     * Shows a confirmation dialog before deleting the account
     */
    function confirmAccountDeletion() {
        if (confirm('¿Está seguro de que desea eliminar su cuenta? Esta acción no se puede deshacer y se perderán todos sus datos.')) {
            // In a real app, you would make an API call to delete the account
            // and then clear local data and redirect to the login page
            
            // For demo purposes, we'll just show a message
            app.showNotification('Su cuenta ha sido eliminada', 'success');
            
            // In a real app, you would redirect to the login page after a delay
            // setTimeout(() => {
            //     window.location.href = 'login.html';
            // }, 2000);
        }
    }
});
