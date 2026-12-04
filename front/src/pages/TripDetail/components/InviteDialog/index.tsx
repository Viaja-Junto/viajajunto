import { useState } from 'react';
import { Check, Copy, Link2 } from 'lucide-react';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import SkeletonText from '@/components/SkeletonText';
import { inviteLink } from '@/constants/routes';
import AddPersonForm from '@/pages/TripDetail/components/AddPersonForm';
import { useCopy } from '@/pages/TripDetail/components/InviteDialog/hooks/useCopy';
import { useInviteCode, useRegenerateInviteCode } from '@/services/trips/queries';
import { getErrorMessage } from '@/utils/errorMessage';
import { toast } from '@/stores/useToastStore';

interface InviteDialogProps {
  tripId: string;
  /** Quem já está na viagem: não aparece na busca por nome. */
  peopleIds: string[];
  open: boolean;
  onClose: () => void;
}

const ICON_PROPS = { size: 18, strokeWidth: 1.75, 'aria-hidden': true } as const;

interface InviteContentProps {
  tripId: string;
}

function InviteContent({ tripId }: InviteContentProps) {
  const invite = useInviteCode(tripId, true);
  const regenerate = useRegenerateInviteCode(tripId);
  const { copy, statusOf, failed } = useCopy();
  const [confirming, setConfirming] = useState(false);
  const code = invite.data?.code;
  const error = invite.error ?? regenerate.error;

  function confirmRegenerate() {
    regenerate.mutate(undefined, {
      onSuccess: () => {
        toast('Novo código gerado');
        setConfirming(false);
      },
    });
  }

  return (
    <div className="flex flex-col gap-md">
      {error && <FormAlert>{getErrorMessage(error)}</FormAlert>}
      {failed && <FormAlert>Não deu para copiar. Selecione o código e copie à mão.</FormAlert>}
      <div className="flex flex-col items-center gap-xs rounded-lg bg-surface-sunken px-md py-lg">
        <span className="text-on-surface-muted type-label-sm">Código do convite</span>
        {code ? (
          <output className="type-number-lg tracking-[0.2em] select-all">{code}</output>
        ) : (
          <SkeletonText typography="type-number-lg" className="w-40" />
        )}
      </div>
      <div className="grid gap-sm sm:grid-cols-2">
        <Button
          disabled={!code}
          onClick={() => code && copy('link', inviteLink(code, window.location.origin))}
        >
          {statusOf('link') === 'copied' ? <Check {...ICON_PROPS} /> : <Link2 {...ICON_PROPS} />}
          {statusOf('link') === 'copied' ? 'Link copiado' : 'Copiar link'}
        </Button>
        <Button variant="soft" disabled={!code} onClick={() => code && copy('code', code)}>
          {statusOf('code') === 'copied' ? <Check {...ICON_PROPS} /> : <Copy {...ICON_PROPS} />}
          {statusOf('code') === 'copied' ? 'Código copiado' : 'Copiar código'}
        </Button>
      </div>
      {confirming ? (
        <div className="flex flex-col gap-sm rounded-lg bg-surface-sunken p-md">
          <p className="m-0 type-body-sm">
            O código atual para de funcionar. Quem já entrou continua na viagem.
          </p>
          <div className="flex flex-wrap gap-sm">
            <Button variant="soft" loading={regenerate.isPending} onClick={confirmRegenerate}>
              Gerar outro código
            </Button>
            <Button variant="ghost" className="h-11 px-5" onClick={() => setConfirming(false)}>
              Manter o atual
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="ghost"
          className="self-center"
          disabled={!code}
          onClick={() => setConfirming(true)}
        >
          Gerar outro código
        </Button>
      )}
    </div>
  );
}

/**
 * "Convidar" (só o dono): o código e o link para mandar à turma, a troca do código, e adicionar
 * direto quem já tem conta, buscando pelo nome.
 */
function InviteDialog({ tripId, peopleIds, open, onClose }: InviteDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Convidar para a viagem"
      description="Mande o link ou o código para a turma. Quem entrar chega como “Só acompanha”, e você pode mudar o papel depois."
    >
      <InviteContent tripId={tripId} />
      <section
        aria-labelledby="add-by-name"
        className="flex flex-col gap-md border-t border-outline pt-lg"
      >
        <h3 id="add-by-name" className="m-0 type-title">
          Ou adicione pelo nome
        </h3>
        <AddPersonForm tripId={tripId} peopleIds={peopleIds} />
      </section>
    </Dialog>
  );
}

export default InviteDialog;
