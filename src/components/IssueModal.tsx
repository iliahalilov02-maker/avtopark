import { useState } from "react";
import { DomainError, issueCar, type StoreState } from "../store";

interface Props {
  state: StoreState;
  carId: string;
  onApply: (next: StoreState) => void;
  onClose: () => void;
}

export function IssueModal({ state, carId, onApply, onClose }: Props) {
  const [driverId, setDriverId] = useState(state.drivers[0]?.id ?? "");
  const [issuedAt, setIssuedAt] = useState(new Date().toISOString().slice(0, 16));
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const result = issueCar(state, {
        carId, driverId, issuedAt: new Date(issuedAt).toISOString(),
      });
      onApply(result.state);
      onClose();
    } catch (err) {
      setError(err instanceof DomainError ? err.message : "Ошибка");
    }
  }

  return (
    <form className="modal" onSubmit={submit}>
      <h3>Выдать автомобиль</h3>
      <label>
        Водитель
        <select value={driverId} onChange={(e) => setDriverId(e.target.value)}>
          {state.drivers.map((d) => (
            <option key={d.id} value={d.id}>{d.fullName} — {d.position}</option>
          ))}
        </select>
      </label>
      <label>
        Дата и время выдачи
        <input type="datetime-local" value={issuedAt} onChange={(e) => setIssuedAt(e.target.value)} />
      </label>
      {error && <div className="error">{error}</div>}
      <div className="actions">
        <button type="button" onClick={onClose}>Отмена</button>
        <button type="submit">Выдать</button>
      </div>
    </form>
  );
}