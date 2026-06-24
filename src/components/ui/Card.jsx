// src/components/ui/Card.jsx
export default function Card({ children, className = '', as: Component = 'div', ...props }) {
  return (
    <Component
      className={`bg-white border border-forest-100 rounded-lg shadow-card ${className}`}
      {...props}
    >
      {children}
    </Component>
  )
}
