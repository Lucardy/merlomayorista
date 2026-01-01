import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { authService } from '../../../services/api';
import Input from '../../UI/Input/Input';
import './LoginForm.css';

const LoginForm = ({ onSuccess, isModal = false }) => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [recordarme, setRecordarme] = useState(false);
    const navigate = useNavigate();
    const { login, isAuthenticated } = useAuth();
    const { showSuccess, showError } = useToast();

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
        
        // Limpiar error del campo cuando el usuario empieza a escribir
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
        
        if (name === 'recordarme') setRecordarme(checked);
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.email) {
            newErrors.email = 'El email es requerido';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'El email no es válido';
        }
        
        if (!formData.password) {
            newErrors.password = 'La contraseña es requerida';
        } else if (formData.password.length < 6) {
            newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }
        
        setLoading(true);

        try {
            const response = await authService.login(formData);
            const data = response.data;
            

            // Backend responde con { success: boolean, message, data }
            if (data?.success) {
                login(data.data, recordarme);
                showSuccess('¡Inicio de sesión exitoso!');
                
                if (isModal && onSuccess) {
                    // Si es modal, llamar al callback de éxito
                    setTimeout(() => {
                        onSuccess();
                    }, 1200);
                } else {
                    // Si es página, navegar
                    setTimeout(() => {
                        navigate('/productos');
                    }, 1200);
                }
            } else {
                // Mostrar error general o específico
                if (data?.message?.includes('email') || data?.message?.includes('Email')) {
                    setErrors({ email: data.message });
                } else if (data?.message?.includes('password') || data?.message?.includes('contraseña')) {
                    setErrors({ password: data.message });
                } else {
                    setErrors({ general: data.message || 'Error al iniciar sesión' });
                }
                showError(data.message || 'Error al iniciar sesión');
            }
        } catch (error) {
            const errorMessage = 'Error al conectar con el servidor';
            setErrors({ general: errorMessage });
            showError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`login-form-container ${isModal ? 'login-form-modal' : ''}`}>
            <div className="login-form-box">
                <h2>Iniciar Sesión</h2>
                
                {errors.general && (
                    <div className="error-message" aria-live="polite">
                        {errors.general}
                    </div>
                )}
                
                <form onSubmit={handleSubmit} autoComplete="on">
                    <Input
                        label="Email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        error={errors.email}
                        required
                        autoComplete="email"
                        placeholder="tu@email.com"
                    />
                    
                    <div className="password-input-wrapper">
                        <Input
                            label="Contraseña"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            error={errors.password}
                            required
                            autoComplete="current-password"
                            placeholder="Tu contraseña"
                        />
                        <button
                            type="button"
                            className="toggle-password"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        >
                            {showPassword ? (
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#18181b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.06 10.06 0 0 1 12 20c-5.05 0-9.27-3.11-11-8 1.09-2.73 2.99-4.98 5.41-6.32M1 1l22 22"/><path d="M9.53 9.53A3.5 3.5 0 0 0 12 15.5c1.93 0 3.5-1.57 3.5-3.5 0-.47-.09-.92-.26-1.33"/></svg>
                            ) : (
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#18181b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3.5"/></svg>
                            )}
                        </button>
                    </div>
                    
                    <div className="recordarme-group">
                        <label className="recordarme-label">
                            <input
                                type="checkbox"
                                name="recordarme"
                                checked={recordarme}
                                onChange={handleChange}
                            />
                            Recordarme
                        </label>
                    </div>
                    
                    <button type="submit" className="login-button" disabled={loading}>
                        {loading ? <span className="spinner-login"></span> : 'Iniciar Sesión'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default LoginForm; 