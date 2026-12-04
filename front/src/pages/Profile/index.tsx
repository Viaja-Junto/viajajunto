import Avatar from '@/components/Avatar';
import BackLink from '@/components/BackLink';
import Button from '@/components/Button';
import Container from '@/components/Container';
import ErrorState from '@/components/ErrorState';
import FormAlert from '@/components/FormAlert';
import SkeletonText from '@/components/SkeletonText';
import TextField from '@/components/TextField';
import DeleteAccount from '@/pages/Profile/components/DeleteAccount';
import VisitedCountries from '@/pages/Profile/components/VisitedCountries';
import { ROUTES } from '@/constants/routes';
import { useProfileForm } from '@/pages/Profile/hooks/useProfileForm';
import { useCurrentUser } from '@/services/auth/queries';
import type { CurrentUser } from '@/services/auth/types';
import { pageTitle } from '@/utils/pageTitle';

interface ProfileFormProps {
  user: CurrentUser;
}

function ProfileForm({ user }: ProfileFormProps) {
  const { form, onSubmit, saving, errorMessage } = useProfileForm(user);
  const { errors } = form.formState;

  return (
    <section aria-labelledby="seus-dados" className="flex flex-col gap-md">
      <h2 id="seus-dados" className="m-0 type-headline-md">
        Seus dados
      </h2>
      <form noValidate onSubmit={onSubmit} className="flex max-w-[28rem] flex-col gap-md">
        {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
        <TextField
          label="Nome"
          autoComplete="name"
          error={errors.name?.message}
          className="[&_input]:bg-surface-raised"
          {...form.register('name')}
        />
        <TextField
          label="E-mail"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          className="[&_input]:bg-surface-raised"
          {...form.register('email')}
        />
        <Button type="submit" loading={saving} className="self-start">
          Salvar
        </Button>
      </form>
    </section>
  );
}

/** Perfil: os dados da conta, os países visitados e apagar a conta. */
function Profile() {
  const user = useCurrentUser();

  return (
    <Container className="flex flex-col gap-2xl pt-md pb-3xl">
      <title>{pageTitle('Seu perfil')}</title>
      <div className="-mb-xl">
        <BackLink fallback={ROUTES.home} label="Voltar" />
      </div>
      {user.isPending && <SkeletonText typography="type-headline-lg" className="w-64" />}
      {user.isError && (
        <ErrorState error={user.error} onRetry={() => user.refetch()} retrying={user.isFetching} />
      )}
      {user.data && (
        <>
          <header className="flex items-center gap-md">
            <Avatar name={user.data.name} className="size-16 type-title" />
            <div className="flex min-w-0 flex-col">
              <h1 className="m-0 truncate type-headline-lg">{user.data.name}</h1>
              <p className="m-0 truncate text-on-surface-muted type-body">{user.data.email}</p>
            </div>
          </header>
          <ProfileForm key={user.data.id} user={user.data} />
          <VisitedCountries />
          <DeleteAccount userId={user.data.id} />
        </>
      )}
    </Container>
  );
}

export default Profile;
