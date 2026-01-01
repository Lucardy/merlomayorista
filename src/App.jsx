import React, { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ProductosProvider } from './context/ProductosContext';
import { CategoriasProvider } from './context/CategoriasContext';
import Layout from './Components/Layout/Layout';
import ErrorBoundary from './Components/UI/ErrorBoundary/ErrorBoundary';
const Home = lazy(() => import('./Pages/Home/Home'));
const Carrito = lazy(() => import('./Pages/Carrito/Carrito'));
const Catalogo = lazy(() => import('./Pages/Catalogo/Catalogo'));
const ProductoDetalle = lazy(() => import('./Pages/ProductoDetalle/ProductoDetalle'));
import { CarritoProvider } from './context/CarritoContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import FormProducto from './Components/Productos/FormProducto';
import EditarProducto from './Components/Productos/EditarProducto';
const ImportProductos = lazy(() => import('./Components/Admin/ImportProductos/ImportProductos'));
import Loader from './Components/UI/Loader/Loader';
import './App.css';

function App() {
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simula carga inicial, puedes reemplazar con lógica real si lo deseas
        const timer = setTimeout(() => setLoading(false), 1200);
        return () => clearTimeout(timer);
    }, []);

    if (loading) return <Loader />;

    return (
        <AuthProvider>
            <CarritoProvider>
                <ToastProvider>
                    <Router>
                        <CategoriasProvider>
                            <ProductosProvider>
                                <Layout>
                                    <ErrorBoundary>
                                        <Suspense fallback={<Loader />}>
                                            <Routes>
                                                <Route path="/" element={<Home />} />
                                                <Route path="/carrito" element={<Carrito />} />
                                                <Route path="/productos" element={<Catalogo />} />
                                                <Route path="/productos/crear" element={<FormProducto />} />
                                                <Route path="/productos/editar/:id" element={<EditarProducto />} />
                                                <Route path="/productos/importar" element={<ImportProductos />} />
                                                <Route path="/productos/:id" element={<ProductoDetalle />} />
                                            </Routes>
                                        </Suspense>
                                    </ErrorBoundary>
                                </Layout>
                            </ProductosProvider>
                        </CategoriasProvider>
                    </Router>
                </ToastProvider>
            </CarritoProvider>
        </AuthProvider>
    );
}

export default App;
