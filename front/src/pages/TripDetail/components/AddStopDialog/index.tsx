import { useController } from 'react-hook-form';
import Button from '@/components/Button';
import DateRangeField from '@/components/DateRangeField';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import { useAddStopForm } from '@/pages/TripDetail/components/AddStopDialog/hooks/useAddStopForm';
import DestinationSearchField from '@/components/DestinationSearchField';
import type { TripDestination } from '@/services/tripDestinations/types';
import type { Trip } from '@/services/trips/types';
import { toDateValue } from '@/utils/date';

const DATE_LABELS = { start: 'Chegada', end: 'Saída' };

interface AddStopFormProps {
  trip: Trip;
  stops: TripDestination[];
  onClose: () => void;
}

function AddStopForm({ trip, stops, onClose }: AddStopFormProps) {
  const { form, taken, full, destination, setDestination, onSubmit, submitting, errorMessage } =
    useAddStopForm({
      trip,
      stops,
      onAdded: onClose,
    });
  const destinationField = useController({ control: form.control, name: 'destinationId' });
  const arrival = useController({ control: form.control, name: 'arrival' });
  const departure = useController({ control: form.control, name: 'departure' });
  // A próxima parada costuma começar quando a anterior termina.
  const lastDeparture = toDateValue(stops.at(-1)?.departure ?? null);

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
      {full && (
        <FormAlert>
          Todos os dias da viagem já têm parada. Para incluir outra, libere dias de uma parada ou
          aumente as datas da viagem.
        </FormAlert>
      )}
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      <DestinationSearchField
        label="Destino"
        hint="Busque pelo nome da cidade ou região."
        value={destination}
        onChange={(next) => {
          setDestination(next);
          destinationField.field.onChange(next?.id ?? '');
        }}
        onBlur={destinationField.field.onBlur}
        error={destinationField.fieldState.error?.message}
      />
      <DateRangeField
        labels={DATE_LABELS}
        hint="Opcional"
        value={{ start: arrival.field.value ?? '', end: departure.field.value ?? '' }}
        onChange={({ start, end }) => {
          arrival.field.onChange(start);
          departure.field.onChange(end);
        }}
        onBlur={() => {
          arrival.field.onBlur();
          departure.field.onBlur();
        }}
        errors={{
          start: arrival.fieldState.error?.message,
          end: departure.fieldState.error?.message,
        }}
        min={toDateValue(trip.startDate)}
        max={toDateValue(trip.endDate)}
        isBlocked={(day) => taken.has(day)}
        defaultFocus={lastDeparture ?? toDateValue(trip.startDate)}
      />
      <div className="mt-xs flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
        <Button variant="ghost" className="h-11 px-5" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" loading={submitting} disabled={full}>
          Adicionar parada
        </Button>
      </div>
    </form>
  );
}

interface AddStopDialogProps extends AddStopFormProps {
  open: boolean;
}

/** "Nova parada": o destino e, se já souber, quando chega e quando sai (dentro das datas da viagem). */
function AddStopDialog({ open, onClose, trip, stops }: AddStopDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Nova parada"
      description="Escolha a cidade e, se já souber, quando chega e quando sai."
    >
      <AddStopForm trip={trip} stops={stops} onClose={onClose} />
    </Dialog>
  );
}

export default AddStopDialog;
