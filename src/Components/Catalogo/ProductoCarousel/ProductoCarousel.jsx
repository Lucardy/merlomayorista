import React, { useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import ProductoCard from '../ProductoCard/ProductoCard';
import './ProductoCarousel.css';

const ProductoCarousel = ({ titulo = 'Productos', productos = [] }) => {
  const viewportRef = useRef(null);
  const [isHovering, setIsHovering] = useState(false);
  const AUTO_INTERVAL_MS = 5000;

  const scrollByPage = (direction = 1) => {
    const el = viewportRef.current;
    if (!el) return;
    const delta = el.clientWidth * 0.9;
    el.scrollBy({ left: delta * direction, behavior: 'smooth' });
  };

  // Autoplay con pausa al hover
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || isHovering || productos.length === 0) return;
    const id = setInterval(() => {
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        scrollByPage(1);
      }
    }, AUTO_INTERVAL_MS);
    return () => clearInterval(id);
  }, [isHovering, productos]);

  if (!Array.isArray(productos) || productos.length === 0) return null;

  return (
    <section className="pcarousel" aria-roledescription="carousel">
      {titulo && <h3 className="pcarousel-title">{titulo}</h3>}

      <div className="pcarousel-container">
        <button
          className="pcarousel-btn prev"
          onClick={() => scrollByPage(-1)}
          aria-label="Anterior"
          type="button"
        >
          <FaChevronLeft />
        </button>

        <div
          className="pcarousel-viewport"
          ref={viewportRef}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          <div className="pcarousel-track">
            {productos.map((p) => (
              <div key={p.id} className="pcarousel-item">
                <ProductoCard producto={p} />
              </div>
            ))}
          </div>
        </div>

        <button
          className="pcarousel-btn next"
          onClick={() => scrollByPage(1)}
          aria-label="Siguiente"
          type="button"
        >
          <FaChevronRight />
        </button>
      </div>
    </section>
  );
};

export default ProductoCarousel;


