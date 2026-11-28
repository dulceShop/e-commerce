import { useScrollReveal } from "../../hooks/useScrollReveal";

export default function SectionReveal({ children, className = "" }) {
  const sectionRef = useScrollReveal();

  return (
    <section ref={sectionRef} className={`fade-in-section ${className}`}>
      {children}
    </section>
  );
}