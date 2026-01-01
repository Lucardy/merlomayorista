import React from 'react';
import './PaginacionCatalogo.css';

const PaginacionCatalogo = ({ 
    paginaActual, 
    totalPaginas, 
    onCambiarPagina 
}) => {
    const generarNumerosPagina = () => {
        const numeros = [];
        const maxPaginasVisibles = 5;
        
        let inicio = Math.max(1, paginaActual - Math.floor(maxPaginasVisibles / 2));
        let fin = Math.min(totalPaginas, inicio + maxPaginasVisibles - 1);
        
        if (fin - inicio + 1 < maxPaginasVisibles) {
            inicio = Math.max(1, fin - maxPaginasVisibles + 1);
        }

        for (let i = inicio; i <= fin; i++) {
            numeros.push(i);
        }

        return numeros;
    };

    return (
        <div className="paginacion-catalogo">
            <button 
                className="btn-pagina"
                onClick={() => onCambiarPagina(paginaActual - 1)}
                disabled={paginaActual === 1}
            >
                Anterior
            </button>

            {paginaActual > 2 && (
                <>
                    <button 
                        className="btn-pagina"
                        onClick={() => onCambiarPagina(1)}
                    >
                        1
                    </button>
                    {paginaActual > 3 && <span className="puntos">...</span>}
                </>
            )}

            {generarNumerosPagina().map(numero => (
                <button
                    key={numero}
                    className={`btn-pagina ${numero === paginaActual ? 'activa' : ''}`}
                    onClick={() => onCambiarPagina(numero)}
                >
                    {numero}
                </button>
            ))}

            {paginaActual < totalPaginas - 1 && (
                <>
                    {paginaActual < totalPaginas - 2 && <span className="puntos">...</span>}
                    <button 
                        className="btn-pagina"
                        onClick={() => onCambiarPagina(totalPaginas)}
                    >
                        {totalPaginas}
                    </button>
                </>
            )}

            <button 
                className="btn-pagina"
                onClick={() => onCambiarPagina(paginaActual + 1)}
                disabled={paginaActual === totalPaginas}
            >
                Siguiente
            </button>
        </div>
    );
};

export default PaginacionCatalogo; 