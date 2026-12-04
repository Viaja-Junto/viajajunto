import { z } from 'zod';

const NAME_MIN = 2;
const NAME_MAX = 80;
const EMAIL_MAX = 254;

/** PATCH /users/:id. Os limites são os do back (UpdateUserDto). */
const updateUserBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(NAME_MIN, `Informe um nome com pelo menos ${NAME_MIN} letras.`)
    .max(NAME_MAX, `O nome pode ter até ${NAME_MAX} caracteres.`),
  email: z
    .string()
    .trim()
    .min(1, 'Informe seu e-mail.')
    .max(EMAIL_MAX, `O e-mail pode ter até ${EMAIL_MAX} caracteres.`)
    .pipe(z.email('Informe um e-mail válido, como ana@exemplo.com.')),
});

/** GET /users/me/visited-countries: países das viagens concluídas. */
const visitedCountrySchema = z.object({
  country: z.string().nullable(),
  countryCode: z.string().nullable(),
  tripCount: z.number().int().nonnegative(),
});

const visitedCountryListSchema = z.array(visitedCountrySchema);

export { updateUserBodySchema, visitedCountryListSchema, visitedCountrySchema };
