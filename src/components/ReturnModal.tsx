import { useState } from "react";
import { DomainError, returnCar, type StoreState } from "../store";

interface Props {
  state: StoreState;
  tripId: string;
  onApply: (next: StoreState) => void;
  onClose: () => void;
}

export function ReturnModal({ state, tripId, onApply, onClose }: Props) {
  const trip = state.trips.find((t) => t.id === tripId)!;
  const [returnedAt, setReturnedAt] = useState(new Date().toISOString().slice(0, 16));
  const [odoEnd, setOdoEnd] = useState("");
  const [newState, setNewState] = useState<"free" | "maintenance">("free");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const result = returnCar(state, {
        tripId,
        returnedAt: new Date(returnedAt).toISOString(),
        odoEnd: Number(odoEnd),
        newState,
        comment: comment || undefined,
      });
      onApply(result.state);
      onClose();
    } catch (err) {
      setError(err instanceof DomainError ? err.message : "Ошибка");
    }
  }

  return (
    <form className="modal" onSubmit={submit}>
      <h3>Возврат автомобиля</h3>
      <p>Начальный пробег: {trip.odoStart} км</p>
      <label>Время возврата<input type="datetime-local" value={returnedAt} onChange={(e) => setReturnedAt(e.target.value)} /></label>
      <label>Конечный пробег, км<input type="number" min={trip.odoStart} value={odoEnd} onChange={(e) => setOdoEnd(e.target.value)} required /></label>
      <label>
        Состояние
        <select value={newState} onChange={(e) => setNewState(e.target.value as "free" | "maintenance")}>
          <option value="free">Свободен</option>
          <option value="maintenance">На обслуживании</option>
        </select>
      </label>
      <label>Комментарий<input value={comment} onChange={(e) => setComment(e.target.value)} /></label>
      {error && <div className="error">{error}</div>}
      <div className="actions">
        <button type="button" onClick={onClose}>Отмена</button>
        <button type="submit">Вернуть</button>
      </div>
    </form>
  );
}