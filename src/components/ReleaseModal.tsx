import { useState } from "react";
import { DomainError, releaseFromMaintenance, type StoreState } from "../store";

interface Props {
  state: StoreState;
  carId: string;
  onApply: (next: StoreState) => void;
  onClose: () => void;
}

export function ReleaseModal({ state, carId, onApply, onClose }: Props) {
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const result = releaseFromMaintenance(state, { carId, comment });
      onApply(result.state);
      onClose();
    } catch (err) {
      setError(err instanceof DomainError ? err.message : "Ошибка");
    }
  }

  return (
    <form className="modal" onSubmit={submit}>
      <h3>Вернуть в доступные</h3>
      <label>Комментарий (обязательно)<input value={comment} onChange={(e) => setComment(e.target.value)} required /></label>
      {error && <div className="error">{error}</div>}
      <div className="actions">
        <button type="button" onClick={onClose}>Отмена</button>
        <button type="submit">Вернуть</button>
      </div>
    </form>
  );
}
