import { useAuth } from '../context/AuthContext';

/**
 * Hook personalizado para verificar si el usuario actual puede ver precios
 * @returns {boolean} true si el usuario puede ver precios, false en caso contrario
 */
export const useCanViewPrices = () => {
    const { user } = useAuth();
    
    // Si no hay usuario logueado, no puede ver precios
    if (!user) {
        return false;
    }
    
    // Si el usuario tiene rol 'admin' o 'vendedor', puede ver precios
    const canViewPrices = user.rol_nombre === 'admin' || user.rol_nombre === 'vendedor';
    
    return canViewPrices;
};

export default useCanViewPrices;
