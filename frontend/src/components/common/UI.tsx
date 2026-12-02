import {
  cloneElement,
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  ReactElement,
} from "react";
import { AlertCircle, Check, Eye, EyeOff, Loader2, X } from "lucide-react";
import { Link } from "react-router-dom";

export function PageHeader({
  eyebrow,
  title,
  accent,
  suffix,
  description,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  suffix?: string;
  description?: string;
}) {
  return (
    <div className="page-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h1>
        {title} <span className="accent">{accent}</span>
        {suffix}
      </h1>
      {description && <p className="page-description">{description}</p>}
    </div>
  );
}

export function Button({
  children,
  busy,
  variant = "primary",
  className = "",
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  busy?: boolean;
  variant?: "primary" | "secondary" | "danger";
}) {
  return (
    <button
      className={`btn-${variant} ${className}`}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      {busy && <Loader2 className="spinner" size={17} aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Pill({
  to,
  children,
  className = "",
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link to={to} className={`btn-primary ${className}`}>
      {children}
    </Link>
  );
}

export function Chip({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "danger" | "warning";
}) {
  return <span className={`chip chip-${tone}`}>{children}</span>;
}

export function Tooltip({
  label,
  children,
}: {
  label: string;
  children: ReactElement;
}) {
  const id = useId();
  return (
    <span className="tooltip">
      {cloneElement(children, { "aria-describedby": id })}
      <span id={id} role="tooltip" className="tooltip-content">
        {label}
      </span>
    </span>
  );
}

export function StatusBadge({
  status,
}: {
  status: "pending" | "progress" | "done" | "failed";
}) {
  const labels = {
    pending: "Pending",
    progress: "In progress",
    done: "Done",
    failed: "Failed",
  };
  return (
    <span
      className={`step-status status-${status}`}
      role="status"
      aria-label={labels[status]}
      title={labels[status]}
    >
      {status === "progress" ? (
        <Loader2 className="spinner" size={18} />
      ) : status === "done" ? (
        <Check size={18} />
      ) : status === "failed" ? (
        <X size={18} />
      ) : (
        <span className="pending-dot" />
      )}
    </span>
  );
}

export function FieldError({
  id,
  children,
}: {
  id?: string;
  children?: ReactNode;
}) {
  return children ? (
    <p id={id} className="field-error" role="alert">
      <AlertCircle size={15} aria-hidden="true" />
      {children}
    </p>
  ) : null;
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
};
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, id, className = "", ...props },
  ref
) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  return (
    <div className="form-field">
      <label className="field-label" htmlFor={fieldId}>
        {label}
      </label>
      <input
        id={fieldId}
        ref={ref}
        className={`input-field ${className}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${fieldId}-hint` : undefined}
        {...props}
      />
      {error ? (
        <FieldError id={`${fieldId}-hint`}>{error}</FieldError>
      ) : (
        hint && (
          <p className="field-hint" id={`${fieldId}-hint`}>
            {hint}
          </p>
        )
      )}
    </div>
  );
});

export const PasswordInput = forwardRef<
  HTMLInputElement,
  InputProps & { strength?: boolean }
>(function PasswordInput(
  { label, error, hint, strength, id, onChange, ...props },
  ref
) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const [visible, setVisible] = useState(false);
  const [length, setLength] = useState(0);
  return (
    <div className="form-field">
      <label className="field-label" htmlFor={fieldId}>
        {label}
      </label>
      <div className="password-control">
        <input
          {...props}
          id={fieldId}
          ref={ref}
          type={visible ? "text" : "password"}
          className="input-field"
          aria-invalid={Boolean(error)}
          aria-describedby={
            error || hint || strength ? `${fieldId}-hint` : undefined
          }
          onChange={(event) => {
            setLength(event.target.value.length);
            onChange?.(event);
          }}
        />
        <button
          type="button"
          className="password-toggle"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          aria-controls={fieldId}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
      {error ? (
        <FieldError id={`${fieldId}-hint`}>{error}</FieldError>
      ) : (
        <p className="field-hint" id={`${fieldId}-hint`}>
          {strength
            ? length === 0
              ? "Use at least 8 characters. Longer passwords are stronger."
              : length < 8
              ? "Keep going — use at least 8 characters."
              : length < 12
              ? "Minimum length met. Add more characters for strength."
              : "Good length. Use a unique password for this account."
            : hint}
        </p>
      )}
    </div>
  );
});

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
}) {
  return (
    <div className="stat-card">
      <p>{label}</p>
      <strong>{value}</strong>
      {hint && <span>{hint}</span>}
    </div>
  );
}

export function ProgressBar({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return (
    <div className="progress-block">
      <progress max={100} value={value} aria-label={label} />
      <div className="progress-caption">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
    </div>
  );
}

export function Dropzone({
  dragging,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { dragging: boolean }) {
  return (
    <div {...props} className={`dropzone ${dragging ? "is-dragging" : ""}`}>
      {children}
    </div>
  );
}

export function Modal({
  title,
  description,
  children,
  onClose,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    const dialog = ref.current!;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    const returnFocus =
      previousFocus?.closest("details")?.querySelector("summary") ||
      previousFocus;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      returnFocus?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const elements = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(
            'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((element) => element.getClientRects().length > 0);
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="modal-heading">
        <div>
          <p className="eyebrow">Share with control</p>
          <h2 id={titleId}>{title}</h2>
          {description && <p id={descriptionId}>{description}</p>}
        </div>
        <Button
          variant="secondary"
          type="button"
          className="icon-button"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <X size={18} />
        </Button>
      </div>
      {children}
    </dialog>
  );
}
