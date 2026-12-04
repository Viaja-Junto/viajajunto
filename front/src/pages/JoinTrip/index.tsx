import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import BackLink from '@/components/BackLink';
import Button from '@/components/Button';
import Container from '@/components/Container';
import FormAlert from '@/components/FormAlert';
import TextField from '@/components/TextField';
import { ROUTES } from '@/constants/routes';
import { useJoinTripForm } from '@/pages/JoinTrip/hooks/useJoinTripForm';
import { pageTitle } from '@/utils/pageTitle';

/** Entrar numa viagem com o código que a turma mandou. Chega como "Só acompanha". */
function JoinTrip() {
  const { form, onSubmit, submitting, errorMessage } = useJoinTripForm();

  return (
    <Container className="flex flex-col gap-md pt-md pb-3xl">
      <title>{pageTitle('Entrar numa viagem')}</title>
      <BackLink fallback={ROUTES.trips} label="Voltar" />
      <m.div
        variants={staggerList}
        initial="hidden"
        animate="visible"
        className="flex max-w-[26rem] flex-col gap-lg"
      >
        <m.header variants={fadeRise} className="flex flex-col gap-xs">
          <h1 className="m-0 type-headline-lg">Entrar numa viagem</h1>
          <p className="m-0 text-on-surface-muted type-body">
            Digite o código que a turma te mandou. Você entra para acompanhar, e quem criou a viagem
            pode liberar a edição depois.
          </p>
        </m.header>
        <m.form variants={fadeRise} noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
          {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
          <TextField
            label="Código do convite"
            placeholder="Ex.: K7M2Q9XA"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            error={form.formState.errors.code?.message}
            className="[&_input]:bg-surface-raised [&_input]:tracking-[0.15em] [&_input]:uppercase"
            {...form.register('code')}
          />
          <Button type="submit" loading={submitting} className="self-start">
            Entrar na viagem
          </Button>
        </m.form>
      </m.div>
    </Container>
  );
}

export default JoinTrip;
