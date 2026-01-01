import React from 'react';
import Navbar from './Navbar/Navbar';
import Footer from './Footer/Footer';
import WhatsAppButton from '../UI/WhatsAppButton/WhatsAppButton';
import ScrollToTop from '../UI/ScrollToTop/ScrollToTop';
import './Layout.css';

const Layout = ({ children }) => {
    return (
        <div className="layout">
            <Navbar />
            <main className="main-content">
                {children}
            </main>
            <Footer />
            <WhatsAppButton />
            <ScrollToTop />
        </div>
    );
};

export default Layout; 