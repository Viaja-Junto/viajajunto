import { useId } from 'react';
import { Link } from 'react-router';
import { LogOut, UserRound } from 'lucide-react';
import * as m from 'motion/react-m';
import { fadeRise } from '@/animations/presets';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import { buttonClasses } from '@/components/Button/styles';
import { ROUTES } from '@/constants/routes';
import Skeleton from '@/components/Skeleton';
import { useUserMenu } from '@/components/TopBar/components/UserMenu/hooks/useUserMenu';

const FALLBACK_NAME = 'Sua conta';

const MENU_LINK_CLASSES = buttonClasses('ghost', 'w-full justify-start rounded-sm px-sm');

/** Avatar no topo que abre os dados da conta e o "Sair". */
function UserMenu() {
  const panelId = useId();
  const { open, toggle, containerRef, triggerRef, user, signOut, signingOut } = useUserMenu();

  if (user.isPending) {
    return <Skeleton className="size-9 rounded-full" />;
  }

  const name = user.data?.name ?? FALLBACK_NAME;

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Conta de ${name}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
        className="flex cursor-pointer rounded-full"
      >
        <Avatar name={name} />
      </button>
      {open && (
        <m.div
          id={panelId}
          variants={fadeRise}
          initial="hidden"
          animate="visible"
          className="absolute top-full right-0 z-40 mt-sm flex w-64 flex-col rounded-md bg-surface-raised p-xs ring-1 ring-outline"
        >
          <div className="flex min-w-0 flex-col px-sm py-sm">
            <p className="m-0 truncate type-title">{name}</p>
            {user.data && (
              <p className="m-0 truncate text-on-surface-muted type-body-sm">{user.data.email}</p>
            )}
          </div>
          <div aria-hidden className="mx-sm my-xs h-px bg-outline" />
          <Link to={ROUTES.profile} onClick={toggle} className={MENU_LINK_CLASSES}>
            <UserRound size={18} strokeWidth={1.75} aria-hidden />
            Seu perfil
          </Link>
          <div aria-hidden className="mx-sm my-xs h-px bg-outline" />
          <Button
            variant="ghost"
            loading={signingOut}
            onClick={signOut}
            className="w-full justify-start rounded-sm px-sm"
          >
            <LogOut size={18} strokeWidth={1.75} aria-hidden />
            Sair
          </Button>
        </m.div>
      )}
    </div>
  );
}

export default UserMenu;
