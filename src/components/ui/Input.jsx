// src/components/ui/Input.jsx
export function Input({ label, error, className = '', id, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-forest-800">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full px-3.5 py-2.5 rounded-md border bg-white text-ink placeholder:text-graphite/50 focus:outline-none focus:ring-2 focus:ring-forest-400/40 focus:border-forest-500 transition-colors ${
          error ? 'border-terracotta-500' : 'border-forest-100'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-terracotta-500">{error}</span>}
    </div>
  )
}

export function Select({ label, error, className = '', id, children, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-forest-800">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full px-3.5 py-2.5 rounded-md border bg-white text-ink focus:outline-none focus:ring-2 focus:ring-forest-400/40 focus:border-forest-500 transition-colors ${
          error ? 'border-terracotta-500' : 'border-forest-100'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <span className="text-xs text-terracotta-500">{error}</span>}
    </div>
  )
}
