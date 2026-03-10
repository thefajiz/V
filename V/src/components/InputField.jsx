import React from 'react';

const InputField = React.forwardRef((
  { label, id, type = 'text', placeholder, value, onChange, error, className = '', ...props },
  ref
) => {
  const baseStyles = 'block w-full px-2 py-2 border border-gray-300 dark:border-gray-700 rounded-lg shadow-sm focus:outline-none focus:ring-phthalo-green focus:border-phthalo-green text-sm bg-input-background-light dark:bg-input-background-dark text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 transition-all duration-150';
  const errorStyles = 'border-red-500 focus:ring-red-500 focus:border-red-500';

  return (
    <div className={`mb-0 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {label}
        </label>
      )}
      <input
        type={type}
        id={id}
        ref={ref}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`${baseStyles} ${error ? errorStyles : ''}`}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
});

InputField.displayName = 'InputField';

export default InputField; 