"use client";

import { useState, type FormEvent } from "react";

const MIN_LENGTH = 12;
const MAX_LENGTH = 72;

type NewPasswordFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  submitLabel: string;
};

function LockIcon() {
  return (
    <svg className="auth-field-icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4.5" y="10" width="15" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function PasswordField({
  id,
  label,
  placeholder,
  value,
  onChange,
  onFocus,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onFocus: () => void;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-input-wrap">
        <LockIcon />
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete="new-password"
          maxLength={MAX_LENGTH}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={onFocus}
          required
        />
        <button
          className="auth-password-toggle"
          type="button"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
              <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5 0 8.3 4.6 9 6.5a9 9 0 0 1-2.7 3.8M6.2 6.2A12 12 0 0 0 3 11.5C3.7 13.4 7 18 12 18c1 0 2-.2 2.8-.5" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2.8 12s3.2-6.5 9.2-6.5 9.2 6.5 9.2 6.5-3.2 6.5-9.2 6.5S2.8 12 2.8 12Z" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

function Requirement({ met, children }: { met: boolean; children: React.ReactNode }) {
  return (
    <li className="auth-requirement" data-met={met}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {met ? (
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        ) : (
          <circle cx="12" cy="12" r="6.5" />
        )}
      </svg>
      <span>{children}</span>
      <span className="sr-only">{met ? "met" : "not met yet"}</span>
    </li>
  );
}

export default function NewPasswordForm({ action, submitLabel }: NewPasswordFormProps) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [touched, setTouched] = useState(false);

  const longEnough = password.length >= MIN_LENGTH;
  const matches = confirmation.length > 0 && password === confirmation;
  const valid = longEnough && matches;
  const showRequirements = touched && !valid;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!valid) {
      event.preventDefault();
      setTouched(true);
    }
  }

  return (
    <>
      <form className="auth-form" action={action} onSubmit={handleSubmit} noValidate>
        <PasswordField
          id="password"
          label="New password"
          placeholder="At least 12 characters"
          value={password}
          onChange={setPassword}
          onFocus={() => setTouched(true)}
        />
        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          placeholder="Re-enter your password"
          value={confirmation}
          onChange={setConfirmation}
          onFocus={() => setTouched(true)}
        />
        <button className="auth-submit" type="submit" disabled={!valid}>
          {submitLabel}
          <span aria-hidden="true">→</span>
        </button>
      </form>
      <div className="auth-requirements" data-visible={showRequirements} role="status" aria-live="polite">
        {showRequirements ? (
          <>
            <p className="auth-requirements-title">Password requirements</p>
            <ul>
              <Requirement met={longEnough}>At least {MIN_LENGTH} characters</Requirement>
              <Requirement met={matches}>Both passwords match</Requirement>
            </ul>
          </>
        ) : null}
      </div>
    </>
  );
}
