type FormValue = string | number | File | null | undefined;

/** FormData turns null into the string "null", so an empty value is sent instead. Undefined is not sent. */
export function toFormData(values: Record<string, FormValue>): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(values)) {
    if (value !== undefined) {
      form.append(name, value instanceof File ? value : String(value ?? ''));
    }
  }

  return form;
}
