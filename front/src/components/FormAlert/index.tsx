import type { ReactNode } from 'react';

interface FormAlertProps {
  children: ReactNode;
}

/** Erro do formulário inteiro (ex.: senha errada), no topo. Erro de um campo vai embaixo do campo. */
function FormAlert({ children }: FormAlertProps) {
  return (
    <div role="alert" className="rounded-md bg-error-container px-md py-sm text-error type-body-sm">
      {children}
    </div>
  );
}

export default FormAlert;
