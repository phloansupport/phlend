import { Label } from "@/components/ui/label";

export const AUTH_FIELD_CLASS =
  "h-12 rounded-xl border border-[#E2E8F0] bg-[#F8FAFD] pl-10 pr-11 text-[13.5px] text-[#0B1B33] placeholder:text-[#B4BAC3] transition-colors focus-visible:border-[#007DFE] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#007DFE]/12";

export const AUTH_LABEL_CLASS =
  "font-display text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#7C8697]";

/** One labelled field with a leading icon and optional trailing control. */
export function AuthField({ id, label, icon: Icon, action, trailing, hint, children }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <Label htmlFor={id} className={AUTH_LABEL_CLASS}>
          {label}
        </Label>
        {action}
      </div>
      <div className="relative">
        {Icon ? (
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]"
            aria-hidden="true"
          />
        ) : null}
        {children}
        {trailing}
      </div>
      {hint}
    </div>
  );
}

export function AuthError({ children }) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className="mb-4 rounded-xl border border-[#F6D3CF] bg-[#FDECEA] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#C43B33]"
    >
      {children}
    </p>
  );
}