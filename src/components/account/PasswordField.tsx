"use client";

import { useId, useState, type RefObject } from "react";
import { FieldError } from "@/components/ui/FieldError";
import { PASSWORD_MIN } from "@/lib/accounts/password";

/** `choosing` is a password being made up, not one being typed in again: the
 *  browser then offers to make one, and the rule is stated before it is broken. */
export function PasswordField({
  label,
  choosing,
  value,
  onChange,
  error,
  inputRef,
}: {
  label: string;
  choosing: boolean;
  value: string;
  onChange: (value: string) => void;
  error: string;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const [visible, setVisible] = useState(false);
  const ruleId = useId();
  const errorId = useId();
  const describedBy = [choosing ? ruleId : "", error ? errorId : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className="mt-4">
      <label className="block">
        <span className="font-semibold">{label}</span>
        <input
          ref={inputRef}
          type={visible ? "text" : "password"}
          name={choosing ? "new-password" : "password"}
          autoComplete={choosing ? "new-password" : "current-password"}
          autoCapitalize="none"
          spellCheck={false}
          className="field mt-2"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
      </label>
      {choosing ? (
        <p id={ruleId} className="small mt-1 text-pretty">
          At least {PASSWORD_MIN} characters. A few words together work well.
        </p>
      ) : null}
      <FieldError id={errorId}>{error}</FieldError>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
        Show password
      </label>
    </div>
  );
}
