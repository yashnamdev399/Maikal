import { useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductsSection from '../components/ProductsSection';
import { ProcessSection, Testimonials } from '../components/StaticSections';

export default function ProductsPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Navbar />
      <div style={{ paddingTop: 66 }}>
        {/* Our Process: From Farm to Your Kitchen */}
        <ProcessSection />

        {/* Products Catalog with Categories and WhatsApp Ordering */}
        <ProductsSection showHeader={false} />

        {/* Customer Love (Testimonials Segment) */}
        <Testimonials />
      </div>
      <Footer />
    </>
  );
}
