import React from 'react';
import Hero from '../../Components/Sections/Hero/Hero';
import Carousel from '../../Components/Sections/Carousel/Carousel';
import ProductosDestacados from '../../Components/Sections/ProductosDestacados/ProductosDestacados';
import CarouselAdmin from '../../Components/Sections/Carousel/CarouselAdmin';
import MarcasCarousel from '../../Components/Sections/MarcasCarousel/MarcasCarousel';
import Nosotros from '../../Components/Sections/Nosotros/Nosotros';

import Testimonios from '../../Components/Sections/Testimonios/Testimonios';
import Contacto from '../../Components/Sections/Contacto/Contacto';
import Ubicacion from '../../Components/Sections/Ubicacion/Ubicacion';
import HorariosReparto from '../../Components/Catalogo/HorariosReparto/HorariosReparto';
import './Home.css';

const Home = () => {
    return (
        <div className="home">
            <Carousel />
            <CarouselAdmin />
            <Hero />
            
            <ProductosDestacados />
            
            <MarcasCarousel />

            {/* <section className="home-section" id="nosotros">
                <div className="section-container">
                    <Nosotros />
                </div>
            </section> */}



            <section className="home-section" id="repartos">
                <div className="section-container">
                    <HorariosReparto />
                </div>
            </section>

            <section className="home-section" id="testimonios">
                <div className="section-container">
                    <Testimonios />
                </div>
            </section>

            <section className="home-section" id="contacto">
                <div className="section-container">
                    <Contacto />
                </div>
            </section>

            <section className="home-section" id="ubicacion">
                <div className="section-container">
                    <Ubicacion />
                </div>
            </section>
        </div>
    );
};

export default Home; 