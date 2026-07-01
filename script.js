
class MultiLanguageAuth {
    constructor() {
        this.currentLanguage = localStorage.getItem('preferredLanguage') || 'hy';
        this.apiBaseUrl = 'http://localhost:3000/api/auth';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadLanguage();
        this.checkAuthentication();
        this.setLanguageSelector();
            this.setupGameUI();
    }

    setupEventListeners() {
        
        document.getElementById('languageSelect').addEventListener('change', (e) => {
            this.changeLanguage(e.target.value);
        });

        
        document.getElementById('showRegister').addEventListener('click', (e) => {
            e.preventDefault();
            this.showForm('register');
        });

        document.getElementById('showLogin').addEventListener('click', (e) => {
            e.preventDefault();
            this.showForm('login');
        });

        
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            this.handleLogin(e);
        });

        
        document.getElementById('registerForm').addEventListener('submit', (e) => {
            this.handleRegister(e);
        });
    }

        setupGameUI() {
            
            const gameModeSelect = document.getElementById('gameMode');
            const engineStrengthGroup = document.getElementById('engineStrengthGroup');
            gameModeSelect.addEventListener('change', (e) => {
                if (e.target.value === 'single') {
                    engineStrengthGroup.style.display = '';
                } else {
                    engineStrengthGroup.style.display = 'none';
                }
            });

            
            const engineStrengthInput = document.getElementById('engineStrength');
            const engineStrengthValue = document.getElementById('engineStrengthValue');
            engineStrengthInput.addEventListener('input', (e) => {
                engineStrengthValue.textContent = e.target.value;
            });

            
            const gameSetupForm = document.getElementById('gameSetupForm');
            gameSetupForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const mode = gameModeSelect.value;
                const time = document.getElementById('gameTime').value;
                const engineStrength = engineStrengthInput.value;
                
                alert(`Խաղի ռեժիմ: ${mode}\nԺամանակ: ${time} րոպե\nՇարժիչի ուժ: ${engineStrength}`);
            });
        }

    setLanguageSelector() {
        document.getElementById('languageSelect').value = this.currentLanguage;
    }

    async changeLanguage(lang) {
        this.currentLanguage = lang;
        localStorage.setItem('preferredLanguage', lang);
        await this.loadLanguage();
    }

    async loadLanguage() {
        try {
            const response = await fetch('/api/translations/' + this.currentLanguage);
            const translations = await response.json();
            
            
            document.querySelectorAll('[data-i18n]').forEach(element => {
                const key = element.getAttribute('data-i18n');
                if (translations[key]) {
                    element.textContent = translations[key];
                }
            });
        } catch (error) {
            console.error('Language loading error:', error);
        }
    }

    async handleLogin(event) {
        event.preventDefault();
        
        const formData = {
            username: document.getElementById('loginUsername').value.trim(),
            password: document.getElementById('loginPassword').value.trim()
        };

        
        if (!this.validateLogin(formData)) {
            return;
        }

        const button = event.target.querySelector('button[type="submit"]');
        const originalText = button.innerHTML;
        
        
        button.innerHTML = '<div class="loading"></div>';
        button.disabled = true;

        try {
            const response = await fetch(this.apiBaseUrl + '/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                
                localStorage.setItem('authToken', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                this.showSuccess(this.getTranslation('LOGIN_SUCCESS'));
                setTimeout(() => {
                    
                    alert('Login successful! Welcome to Veritas Chess!');
                }, 2000);
            } else {
                this.showError(this.getTranslation(data.message));
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showError(this.getTranslation('SERVER_ERROR'));
        } finally {
            
            button.innerHTML = originalText;
            button.disabled = false;
        }
    }

    async handleRegister(event) {
        event.preventDefault();
        
        const formData = {
            username: document.getElementById('regUsername').value.trim(),
            email: document.getElementById('regEmail').value.trim(),
            password: document.getElementById('regPassword').value.trim(),
            preferredLanguage: document.getElementById('regLanguage').value
        };

        
        if (!this.validateRegister(formData)) {
            return;
        }

        const button = event.target.querySelector('button[type="submit"]');
        const originalText = button.innerHTML;
        
        
        button.innerHTML = '<div class="loading"></div>';
        button.disabled = true;

        try {
            const response = await fetch(this.apiBaseUrl + '/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                this.showSuccess(this.getTranslation('REGISTER_SUCCESS'));
                this.showForm('login');
                document.getElementById('registerForm').reset();
            } else {
                this.showError(this.getTranslation(data.message));
            }
        } catch (error) {
            console.error('Registration error:', error);
            this.showError(this.getTranslation('SERVER_ERROR'));
        } finally {
            
            button.innerHTML = originalText;
            button.disabled = false;
        }
    }

    validateLogin(data) {
        this.clearErrors('login');
        let isValid = true;

        if (data.username.length < 3) {
            this.showFieldError('loginUsernameError', this.getTranslation('USERNAME_TOO_SHORT'));
            isValid = false;
        }

        if (data.password.length < 6) {
            this.showFieldError('loginPasswordError', this.getTranslation('PASSWORD_TOO_SHORT'));
            isValid = false;
        }

        return isValid;
    }

    validateRegister(data) {
        this.clearErrors('register');
        let isValid = true;

        if (data.username.length < 3) {
            this.showFieldError('regUsernameError', this.getTranslation('USERNAME_TOO_SHORT'));
            isValid = false;
        }

        if (!this.isValidEmail(data.email)) {
            this.showFieldError('regEmailError', this.getTranslation('INVALID_EMAIL'));
            isValid = false;
        }

        if (data.password.length < 6) {
            this.showFieldError('regPasswordError', this.getTranslation('PASSWORD_TOO_SHORT'));
            isValid = false;
        }

        return isValid;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    showForm(formType) {
        document.getElementById('loginContainer').classList.toggle('active', formType === 'login');
        document.getElementById('registerContainer').classList.toggle('active', formType === 'register');
    }

    showFieldError(elementId, message) {
        document.getElementById(elementId).textContent = message;
    }

    clearErrors(formType) {
        const errorElements = document.querySelectorAll(`#${formType}Container .error-message`);
        errorElements.forEach(element => {
            element.textContent = '';
        });
    }

    showSuccess(message) {
        const successElement = document.getElementById('successMessage');
        successElement.textContent = message;
        successElement.style.display = 'block';
        setTimeout(() => {
            successElement.style.display = 'none';
        }, 5000);
    }

    showError(message) {
        const errorElement = document.getElementById('errorMessage');
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        setTimeout(() => {
            errorElement.style.display = 'none';
        }, 5000);
    }

    getTranslation(key) {
        const translations = {
            'hy': {
                'LOGIN_SUCCESS': 'Մուտքագրված է հաջողությամբ',
                'REGISTER_SUCCESS': 'Գրանցումը հաջողությամբ ավարտված է',
                'INVALID_CREDENTIALS': 'Սխալ օգտանուն կամ գաղտնաբառ',
                'USER_EXISTS': 'Օգտանունը կամ էլ. փոստը արդեն գոյություն ունի',
                'SERVER_ERROR': 'Սերվերի սխալ',
                'USERNAME_TOO_SHORT': 'Օգտանունը պետք է պարունակի առնվազն 3 նիշ',
                'PASSWORD_TOO_SHORT': 'Գաղտնաբառը պետք է պարունակի առնվազն 6 նիշ',
                'INVALID_EMAIL': 'Նշված էլ. փոստը վավեր չէ'
            },
            'en': {
                'LOGIN_SUCCESS': 'Login successful',
                'REGISTER_SUCCESS': 'Registration completed successfully',
                'INVALID_CREDENTIALS': 'Invalid username or password',
                'USER_EXISTS': 'Username or email already exists',
                'SERVER_ERROR': 'Server error',
                'USERNAME_TOO_SHORT': 'Username must be at least 3 characters',
                'PASSWORD_TOO_SHORT': 'Password must be at least 6 characters',
                'INVALID_EMAIL': 'Invalid email address'
            },
            'ru': {
                'LOGIN_SUCCESS': 'Вход выполнен успешно',
                'REGISTER_SUCCESS': 'Регистрация успешно завершена',
                'INVALID_CREDENTIALS': 'Неверное имя пользователя или пароль',
                'USER_EXISTS': 'Имя пользователя или email уже существуют',
                'SERVER_ERROR': 'Ошибка сервера',
                'USERNAME_TOO_SHORT': 'Имя пользователя должно содержать не менее 3 символов',
                'PASSWORD_TOO_SHORT': 'Пароль должен содержать не менее 6 символов',
                'INVALID_EMAIL': 'Неверный адрес электронной почты'
            },
            'es': {
                'LOGIN_SUCCESS': 'Inicio de sesión exitoso',
                'REGISTER_SUCCESS': 'Registro completado exitosamente',
                'INVALID_CREDENTIALS': 'Nombre de usuario o contraseña incorrectos',
                'USER_EXISTS': 'El nombre de usuario o correo electrónico ya existe',
                'SERVER_ERROR': 'Error del servidor',
                'USERNAME_TOO_SHORT': 'El nombre de usuario debe tener al menos 3 caracteres',
                'PASSWORD_TOO_SHORT': 'La contraseña debe tener al menos 6 caracteres',
                'INVALID_EMAIL': 'Dirección de correo electrónico no válida'
            },
            'fr': {
                'LOGIN_SUCCESS': 'Connexion réussie',
                'REGISTER_SUCCESS': 'Inscription terminée avec succès',
                'INVALID_CREDENTIALS': 'Nom d\'utilisateur ou mot de passe incorrect',
                'USER_EXISTS': 'Le nom d\'utilisateur ou l\'e-mail existe déjà',
                'SERVER_ERROR': 'Erreur du serveur',
                'USERNAME_TOO_SHORT': 'Le nom d\'utilisateur doit contenir au moins 3 caractères',
                'PASSWORD_TOO_SHORT': 'Le mot de passe doit contenir au moins 6 caractères',
                'INVALID_EMAIL': 'Adresse e-mail non valide'
            }
        };

        return translations[this.currentLanguage]?.[key] || key;
    }

    async checkAuthentication() {
        const token = localStorage.getItem('authToken');
        if (token) {
            try {
                const response = await fetch(this.apiBaseUrl + '/verify', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (response.ok) {
                    console.log('User already authenticated');
                }
            } catch (error) {
                console.error('Auth check error:', error);
                localStorage.removeItem('authToken');
                localStorage.removeItem('user');
            }
        }
    }
}


document.addEventListener('DOMContentLoaded', () => {
    new MultiLanguageAuth();
});