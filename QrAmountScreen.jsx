import QrAvatar from "@/components/zf/qr/QrAvatar";

export default function QrAmountScreen({ merchant, logo, logoAlt = null, amount, onChange, onNext, error }) {
  const valid = Number(amount) > 0;

  return (
    <div className="bg-white px-5 pb-8 pt-6">
      <div className="flex flex-col items-center">
        <QrAvatar name={merchant} logo={logo} logoAlt={logoAlt} />
        <p className="mt-3 text-center text-[16px] font-semibold text-[#4A4A4A]">{merchant}</p>
      </div>

      <div className="mt-9 flex items-baseline justify-center gap-1.5 border-b border-[#C9CDD4] pb-2">
        <span className="text-[15px] font-medium text-[#8A8F98]">PHP</span>
        <input
          value={amount}
          onChange={(event) => onChange(event.target.value)}
          inputMode="decimal"
          placeholder="0.00"
          autoFocus
          className="w-[160px] bg-transparent text-center font-display text-[26px] font-semibold text-[#2D2D2D] outline-none placeholder:font-normal placeholder:text-[#C9CDD4]"
        />
      </div>
      <p className="mt-2 text-center text-[12px] text-[#A0A0A0]">Enter Amount</p>

      {error ? <p className="mt-4 text-center text-[12px] text-[#D93025]">{error}</p> : null}

      <button
        type="button"
        onClick={onNext}
        disabled={!valid}
        className="mt-10 w-full rounded-lg bg-[#0067FF] py-3.5 text-[15px] font-semibold text-white disabled:bg-[#B9CDEB]"
      >
        Next
      </button>
    </div>
  );
}