export type Errors = Record<string, string>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+\d][\d\s-]{6,17}$/;

export const validators = {
  required: (v: string, label: string) => (v.trim() ? null : `Please enter your ${label.toLowerCase()}.`),
  email: (v: string) => (!v.trim() ? 'Please enter your email address.' : EMAIL.test(v.trim()) ? null : 'Please enter a valid email address, e.g. name@example.com.'),
  phone: (v: string) => (!v.trim() || PHONE.test(v.trim()) ? null : 'Please enter a valid phone number (digits, spaces or +).'),
  message: (v: string) => (v.trim().length >= 10 ? null : 'Please write a short message (at least 10 characters).'),
};

/** Focus the first invalid control so keyboard and screen-reader users land on the problem. */
export function focusFirstError(form: HTMLFormElement, errors: Errors) {
  const first = Object.keys(errors)[0];
  if (first) form.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
}
