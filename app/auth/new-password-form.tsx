"use client";

import { useState, type FormEvent } from "react";
import {
  MAX_PASSWORD_LENGTH,
  describePolicy,
  requirementMessage,
  unmetRequirements,
  type PasswordPolicy,
} from "../../lib/auth/password-policy";

type NewPasswordFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  policy: PasswordPolicy;
  submitLabel: string;
  serverError?: string;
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
  describedBy,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  describedBy?: string;
  onChange: (value: string) => void;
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
          maxLength={MAX_PASSWORD_LENGTH}
          aria-describedby={describedBy}
          value={value}
          onChange={(event) => onChange(event.target.value)}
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

export default function NewPasswordForm({ action, policy, submitLabel, serverError }: NewPasswordFormProps) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(serverError ?? null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const unmet = unmetRequirements(password, policy);
    const message = unmet.length
      ? requirementMessage(unmet)
      : password !== confirmation
        ? "Passwords don’t match. Re-enter the same password in both fields."
        : null;
    if (message) {
      event.preventDefault();
      setError(message);
    }
  }

  return (
    <>
      {error ? (
        <p className="auth-error" role="alert">
          {error}
        </p>
      ) : null}
      <form className="auth-form" action={action} onSubmit={handleSubmit} noValidate>
        <PasswordField
          id="password"
          label="New password"
          placeholder={`At least ${policy.minLength} characters`}
          describedBy="password-requirements"
          value={password}
          onChange={(value) => {
            setPassword(value);
            setError(null);
          }}
        />
        <p id="password-requirements" className="auth-field-hint">
          {describePolicy(policy)}
        </p>
        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          placeholder="Re-enter your password"
          value={confirmation}
          onChange={(value) => {
            setConfirmation(value);
            setError(null);
          }}
        />
        <button className="auth-submit" type="submit">
          {submitLabel}
          <span aria-hidden="true">→</span>
        </button>
      </form>
    </>
  );
}
