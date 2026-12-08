// Service form builder (T-40): extra questions a service asks on its application form.
// A service stores formFields: [{ id, type, label, help, required, options }] and formVersion.
// An application stores formData.answers: [{ id, label, value }] (the label is copied, so later edits
// to the form never change what an old application shows) and formData.formVersion.
// Files are not a question type: they go in the service's "Required documents" list.

export const FIELD_TYPES = {
  text: 'Short text',
  textarea: 'Long text',
  number: 'Number',
  date: 'Date',
  email: 'Email',
  mobile: 'Mobile number',
  select: 'Dropdown (choose one)',
  checkbox: 'Tick box (yes / no)',
};
export const MAX_FIELDS = 25;
const MAX_LABEL = 120;
const MAX_HELP = 200;
const MAX_OPTIONS = 20;
const MAX_ANSWER = 500;

const randomId = () => `q${Math.random().toString(36).slice(2, 8)}`;

export const newField = (type = 'text') => ({ id: randomId(), type, label: '', help: '', required: false, options: [] });

/** Tidies what the builder produced. Returns { fields } or { error } (shown to the admin). */
export function cleanFields(list = []) {
  if (list.length > MAX_FIELDS) return { error: `A form can have up to ${MAX_FIELDS} questions.` };
  const seen = new Set();
  const fields = [];
  for (const [index, field] of list.entries()) {
    const label = String(field.label || '').trim().slice(0, MAX_LABEL);
    if (!label) return { error: `Question ${index + 1} needs a question text.` };
    const type = FIELD_TYPES[field.type] ? field.type : 'text';
    let id = /^[a-z0-9]{2,12}$/i.test(field.id || '') ? field.id : randomId();
    while (seen.has(id)) id = randomId();
    seen.add(id);
    const options = type === 'select'
      ? [...new Set((field.options || []).map(item => String(item).trim().slice(0, 80)).filter(Boolean))].slice(0, MAX_OPTIONS)
      : [];
    if (type === 'select' && options.length < 2) return { error: `“${label}” is a dropdown: give at least two choices, one per line.` };
    fields.push({ id, type, label, help: String(field.help || '').trim().slice(0, MAX_HELP), required: Boolean(field.required), options });
  }
  return { fields };
}

/** True when two field lists are the same (so the form version only goes up on a real change). */
export const sameFields = (a = [], b = []) => JSON.stringify(a) === JSON.stringify(b);

/** Empty answers for a form, or the saved ones (by id) when continuing a draft. */
export function initialAnswers(fields = [], saved = []) {
  const byId = Object.fromEntries((saved || []).map(item => [item.id, item.value]));
  return Object.fromEntries(fields.map(field => [field.id, byId[field.id] ?? (field.type === 'checkbox' ? false : '')]));
}

/** { [fieldId]: message } for answers that are missing or not valid; empty when all is fine. */
export function answerErrors(fields = [], answers = {}) {
  const errors = {};
  for (const field of fields) {
    const value = answers[field.id];
    const text = typeof value === 'string' ? value.trim() : '';
    if (field.type === 'checkbox') {
      if (field.required && value !== true) errors[field.id] = 'Please tick this box to continue.';
      continue;
    }
    if (!text) { if (field.required) errors[field.id] = 'Please answer this question.'; continue; }
    if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) errors[field.id] = 'Please enter a valid email address.';
    if (field.type === 'mobile' && !/^[6-9][0-9]{9}$/.test(text.replace(/\D/g, '').slice(-10))) errors[field.id] = 'Please enter a 10-digit mobile number.';
    if (field.type === 'number' && !Number.isFinite(Number(text))) errors[field.id] = 'Please enter a number.';
    if (field.type === 'select' && !field.options.includes(text)) errors[field.id] = 'Please choose one of the options.';
  }
  return errors;
}

/** What is saved with the application: [{ id, label, value }], only for questions of the current form. */
export const answersForSaving = (fields = [], answers = {}) => fields.map(field => ({
  id: field.id,
  label: field.label,
  value: field.type === 'checkbox' ? answers[field.id] === true : String(answers[field.id] ?? '').trim().slice(0, MAX_ANSWER),
}));

/** An answer as text for review and staff screens. */
export const answerText = (value) => (value === true ? 'Yes' : value === false ? 'No' : String(value || '').trim() || '—');
