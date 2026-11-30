import { Minus, Plus } from "lucide-react";

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label = "Quantité",
}) {
  function decrease() {
    onChange(Math.max(min, value - 1));
  }

  function increase() {
    onChange(Math.min(max, value + 1));
  }

  return (
    <div className="inline-flex items-center border border-black">
      <button
        type="button"
        className="grid h-11 w-11 place-items-center transition-colors hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        aria-label={`Diminuer la ${label.toLocaleLowerCase("fr")}`}
        disabled={value <= min}
        onClick={decrease}
      >
        <Minus size={16} />
      </button>

      <span className="grid h-11 min-w-10 place-items-center border-x border-black text-sm">
        {value}
      </span>

      <button
        type="button"
        className="grid h-11 w-11 place-items-center transition-colors hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        aria-label={`Augmenter la ${label.toLocaleLowerCase("fr")}`}
        disabled={value >= max}
        onClick={increase}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}