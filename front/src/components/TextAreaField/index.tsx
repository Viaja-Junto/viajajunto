import { useId, type ComponentProps } from 'react';
import { fieldClasses, fieldMessageClasses } from '@/components/TextField/styles';
import { cn } from '@/utils/cn';

interface TextAreaFieldProps extends ComponentProps<'textarea'> {
  label: string;
  error?: string;
  hint?: string;
}

/** Campo de texto longo do DS (descrição, anotações), com o mesmo visual do TextField. */
function TextAreaField({
  label,
  error,
  hint,
  id,
  className,
  rows = 3,
  ...props
}: TextAreaFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const messageId = `${fieldId}-message`;
  const message = error ?? hint;

  return (
    <div className={cn('flex flex-col gap-xs', className)}>
      <label htmlFor={fieldId} className="text-on-surface type-label">
        {label}
      </label>
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={fieldClasses(Boolean(error), 'h-auto resize-y py-3')}
        {...props}
      />
      {message && (
        <p id={messageId} className={fieldMessageClasses(Boolean(error))}>
          {message}
        </p>
      )}
    </div>
  );
}

export default TextAreaField;
