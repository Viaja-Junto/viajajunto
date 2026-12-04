import { Controller } from 'react-hook-form';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import SelectField from '@/components/SelectField';
import TextField from '@/components/TextField';
import { useActivityForm } from '@/pages/TripDetail/components/ActivityDialog/hooks/useActivityForm';
import type { Destination } from '@/services/destinations/types';
import { useDestinationSpots } from '@/services/touristSpots/queries';
import type { TripActivity } from '@/services/tripActivities/types';
import type { TouristSpot } from '@/services/touristSpots/types';
import type { TripDestination } from '@/services/tripDestinations/types';
import {
  durationOptions,
  formatDuration,
  stayDayOptions,
  timeOptions,
  withCurrentOption,
  type Option,
} from '@/utils/activities';

const TIMES = timeOptions();
const DURATIONS = durationOptions();

/** Atividade em edição, com o ponto (que não muda) para mostrar o nome. */
interface EditingActivity {
  activity: TripActivity;
  spot: TouristSpot;
}

interface ActivityFormProps {
  stop: TripDestination;
  destination: Destination;
  currency: string;
  editing: EditingActivity | null;
  onClose: () => void;
}

function ActivityForm({ stop, destination, currency, editing, onClose }: ActivityFormProps) {
  // Na edição o ponto não muda: a lista de pontos nem é buscada.
  const spots = useDestinationSpots(destination.id, editing === null);
  const activity = editing?.activity ?? null;
  const { form, initial, onSubmit, submitting, errorMessage } = useActivityForm({
    tripDestinationId: stop.id,
    activity,
    onSaved: onClose,
  });
  const { errors } = form.formState;
  const days = withCurrentOption(
    stayDayOptions(stop.arrival, stop.departure),
    initial.day,
    initial.day
  );
  const times = withCurrentOption(TIMES, initial.time, initial.time);
  const durations = withCurrentOption(
    DURATIONS,
    initial.duration,
    initial.duration ? formatDuration(Number(initial.duration)) : ''
  );
  const spotOptions: Option[] = (spots.data ?? []).map((spot) => ({
    value: spot.id,
    label: spot.name,
  }));
  const noSpots = editing === null && !spots.isPending && spotOptions.length === 0;

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      {editing && (
        <p className="m-0 flex flex-col gap-xs">
          <span className="text-on-surface type-label">Atividade</span>
          <span className="type-body">{editing.spot.name}</span>
        </p>
      )}
      {!editing && noSpots && (
        <p className="m-0 rounded-lg bg-surface-sunken p-md text-on-surface-muted type-body">
          {`Ainda não há atividades no catálogo de ${destination.name}.`}
        </p>
      )}
      {!editing && !noSpots && (
        <Controller
          control={form.control}
          name="touristSpotId"
          render={({ field, fieldState }) => (
            <SelectField
              label="Atividade do catálogo"
              options={spotOptions}
              placeholder={spots.isPending ? 'Carregando atividades…' : 'Escolher'}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
      )}
      {/* Parada sem datas: a atividade fica sem horário. */}
      {days.length > 0 && (
        <div className="grid gap-md sm:grid-cols-2">
          <Controller
            control={form.control}
            name="day"
            render={({ field }) => (
              <SelectField
                label="Dia"
                options={[{ value: '', label: 'Sem dia' }, ...days]}
                placeholder="Sem dia"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          <Controller
            control={form.control}
            name="time"
            render={({ field, fieldState }) => (
              <SelectField
                label="Horário"
                options={[{ value: '', label: 'Sem horário' }, ...times]}
                placeholder="Sem horário"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
              />
            )}
          />
        </div>
      )}
      <div className="grid gap-md sm:grid-cols-2">
        <Controller
          control={form.control}
          name="duration"
          render={({ field }) => (
            <SelectField
              label="Duração"
              hint="Opcional"
              options={[{ value: '', label: 'Sem duração' }, ...durations]}
              placeholder="Sem duração"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <TextField
          label="Custo por pessoa"
          inputMode="decimal"
          placeholder="0,00"
          hint={`Em ${currency}. Opcional; 0 se for de graça.`}
          error={errors.cost?.message}
          {...form.register('cost')}
        />
      </div>
      <div className="mt-xs flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
        <Button variant="ghost" className="h-11 px-5" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" loading={submitting} disabled={noSpots}>
          {editing ? 'Salvar' : 'Adicionar atividade'}
        </Button>
      </div>
    </form>
  );
}

interface ActivityDialogProps extends ActivityFormProps {
  open: boolean;
}

/**
 * "Adicionar atividade" (um ponto turístico do destino, com dia e horário dentro da estadia) ou,
 * com `editing`, "Editar atividade" (horário, duração e custo).
 */
function ActivityDialog({ open, onClose, ...props }: ActivityDialogProps) {
  const { destination, editing } = props;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={editing ? 'Editar atividade' : 'Adicionar atividade'}
      description={
        editing
          ? `Quando a turma vai a ${editing.spot.name}, por quanto tempo e quanto custa.`
          : `O que a turma vai fazer em ${destination.name}. Entra como “em aberto” até alguém confirmar.`
      }
    >
      <ActivityForm {...props} onClose={onClose} />
    </Dialog>
  );
}

export type { EditingActivity };
export default ActivityDialog;
