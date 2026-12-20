import { useState } from "react";
import { DomainError, registerCar, type StoreState } from "../store";

interface Props {
  state: StoreState;
  onApply: (next: StoreState) => void;
  onClose: () => void;
}

export function CarForm({ state, onApply, onClose }: Props) {
  const [plate, setPlate] = useState("");
  const [model, setModel] = useState("");
  const [city, setCity] = useState("");
  const [odometer, setOdometer] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const result = registerCar(state, {
        plate, model, city, odometer: Number(odometer),
      });
      onApply(result.state);
      onClose();
    } catch (err) {
      setError(err instanceof DomainError ? err.message : "Ошибка");
    }
  }

  return (
    <form className="modal" onSubmit={submit}>
      <h3>Добавить автомобиль</h3>
      <label>Госномер<input value={plate} onChange={(e) => setPlate(e.target.value)} required /></label>
      <label>Модель<input value={model} onChange={(e) => setModel(e.target.value)} required /></label>
      <label>Город<input value={city} onChange={(e) => setCity(e.target.value)} required /></label>
      <label>Пробег, км<input type="number" min={0} value={odometer} onChange={(e) => setOdometer(e.target.value)} required /></label>
      {error && <div className="error">{error}</div>}
      <div className="actions">
        <button type="button" onClick={onClose}>Отмена</button>
        <button type="submit">Сохранить</button>
      </div>
    </form>
  );
}