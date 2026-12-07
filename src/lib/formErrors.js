// Our own field messages instead of the browser's pop-up bubbles (forms use noValidate).

/** Form elements → { name: message } for the ones the browser marks invalid. A field's `title` names what is expected. */
export function fieldErrors(elements) {
  const errors = {};
  for (const el of elements) {
    if (!el?.name || !el.validity || el.validity.valid || errors[el.name]) continue;
    const v = el.validity;
    errors[el.name] = v.valueMissing ? 'Please fill this in.'
      : (v.patternMismatch || v.typeMismatch) ? (el.title ? `Enter a ${el.title}.` : 'Please check the format.')
      : (v.tooShort || v.rangeUnderflow) ? 'This looks too short. Please check it.'
      : v.rangeOverflow ? 'This value is too high. Please check it.'
      : 'Please check this.';
  }
  return errors;
}
