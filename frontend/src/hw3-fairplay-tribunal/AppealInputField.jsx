import { useId } from 'react';
import { useAppealForm } from './AppealFormContext.jsx';

export default function AppealInputField({
  name,
  label,
  type = 'text',
  multiline = false,
  placeholder = '',
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const { values, errors, updateField } = useAppealForm();
  const error = errors[name];
  const value = values[name] ?? '';

  if (type === 'checkbox') {
    return (
      <div className="field-group field-checkbox">
        <label htmlFor={id} className="checkbox-label">
          <input
            id={id}
            name={name}
            type="checkbox"
            checked={Boolean(value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => updateField(name, event.target.checked)}
          />
          <span>{label}</span>
        </label>
        {error && (
          <span id={errorId} role="alert" className="field-error">
            {error}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="field-group">
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea
          id={id}
          name={name}
          rows={3}
          placeholder={placeholder}
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => updateField(name, event.target.value)}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => updateField(name, event.target.value)}
        />
      )}
      {error && (
        <span id={errorId} role="alert" className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}
