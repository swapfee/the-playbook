export type PasswordPolicy = {
  minLength: number;
  lowercase: boolean;
  uppercase: boolean;
  number: boolean;
  nonAlphanumeric: boolean;
};

// Used only when Descope's policy endpoint cannot be reached. Descope still
// enforces its own policy when the password is saved.
export const DEFAULT_PASSWORD_POLICY: PasswordPolicy = {
  minLength: 8,
  lowercase: true,
  uppercase: true,
  number: true,
  nonAlphanumeric: true,
};

export const MAX_PASSWORD_LENGTH = 64;

export function unmetRequirements(password: string, policy: PasswordPolicy) {
  const unmet: string[] = [];
  if (password.length < policy.minLength) unmet.push(`at least ${policy.minLength} characters`);
  if (policy.uppercase && !/[A-Z]/.test(password)) unmet.push("an uppercase letter");
  if (policy.lowercase && !/[a-z]/.test(password)) unmet.push("a lowercase letter");
  if (policy.number && !/[0-9]/.test(password)) unmet.push("a number");
  if (policy.nonAlphanumeric && !/[^A-Za-z0-9]/.test(password)) unmet.push("a symbol");
  return unmet;
}

function joinList(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function describePolicy(policy: PasswordPolicy) {
  const extras = unmetRequirements("", { ...policy, minLength: 0 });
  const length = `At least ${policy.minLength} characters`;
  return extras.length ? `${length}, with ${joinList(extras)}.` : `${length}.`;
}

export function requirementMessage(unmet: string[]) {
  return `Password doesn’t meet the requirements. Add ${joinList(unmet)}.`;
}
