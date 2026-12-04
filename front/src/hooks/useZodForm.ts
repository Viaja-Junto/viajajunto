import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type FieldValues, type UseFormProps } from 'react-hook-form';
import type { z } from 'zod';

type ZodFormSchema = z.ZodType<FieldValues, FieldValues>;

type ZodFormOptions<Schema extends ZodFormSchema> = Omit<
  UseFormProps<z.input<Schema>, unknown, z.output<Schema>>,
  'resolver'
>;

/**
 * `useForm` com o schema do zod como validação. Valida ao sair do campo e, depois disso,
 * a cada mudança (`onTouched`), para não mostrar erro enquanto a pessoa ainda digita.
 */
function useZodForm<Schema extends ZodFormSchema>(
  schema: Schema,
  options: ZodFormOptions<Schema> = {}
) {
  return useForm<z.input<Schema>, unknown, z.output<Schema>>({
    mode: 'onTouched',
    ...options,
    resolver: zodResolver(schema),
  });
}

export { useZodForm };
