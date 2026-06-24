import { forwardRef } from 'react'

const Input = forwardRef(function Input(
  { label, hint, error, className = '', id, ...rest },
  ref
) {
  const inputId = id || rest.name
  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="label-base">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={[
          'input-base',
          error ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : '',
        ].join(' ')}
        {...rest}
      />
      {error ? (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  )
})

export default Input
