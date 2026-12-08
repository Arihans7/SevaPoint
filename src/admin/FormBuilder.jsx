import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { FIELD_TYPES, MAX_FIELDS, newField } from '../lib/formFields';

/**
 * Service form builder (T-40): the extra questions customers answer when applying.
 * Controlled: `fields` in, `onChange(next)` out. Checked and tidied by cleanFields() when the service is saved.
 */
export default function FormBuilder({ fields, onChange, disabled }) {
  const [addType, setAddType] = useState('text');
  const update = (index, changes) => onChange(fields.map((field, i) => (i === index ? { ...field, ...changes } : field)));
  const move = (index, step) => {
    const next = [...fields];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
  };
  const remove = (index) => {
    if (fields[index].label && !window.confirm(`Remove the question “${fields[index].label}”? Applications already sent keep their answer.`)) return;
    onChange(fields.filter((_, i) => i !== index));
  };

  return (
    <div className="form-builder">
      {!fields.length && <p className="admin-no-documents">No extra questions. Customers fill in only name, mobile, email, address and documents.</p>}
      <ol className="form-builder-list">
        {fields.map((field, index) => (
          <li key={field.id} className="form-builder-item">
            <div className="form-builder-head">
              <strong>Question {index + 1}</strong>
              <span className="form-builder-tools">
                <button type="button" className="admin-icon-button" onClick={() => move(index, -1)} disabled={disabled || index === 0} aria-label={`Move question ${index + 1} up`}><ArrowUp size={14}/></button>
                <button type="button" className="admin-icon-button" onClick={() => move(index, 1)} disabled={disabled || index === fields.length - 1} aria-label={`Move question ${index + 1} down`}><ArrowDown size={14}/></button>
                <button type="button" className="admin-icon-button" onClick={() => remove(index)} disabled={disabled} aria-label={`Remove question ${index + 1}`}><Trash2 size={14}/> Remove</button>
              </span>
            </div>
            <div className="admin-edit-grid">
              <label className="admin-edit-full">Question<input value={field.label} onChange={event => update(index, { label: event.target.value })} maxLength="120" placeholder="e.g. Father’s full name" required/></label>
              <label>Answer type<select value={field.type} onChange={event => update(index, { type: event.target.value })}>{Object.entries(FIELD_TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
              <label className="admin-check-label form-builder-required"><input type="checkbox" checked={field.required} onChange={event => update(index, { required: event.target.checked })}/> {field.type === 'checkbox' ? 'Must be ticked' : 'Answer required'}</label>
              <label className="admin-edit-full">Help text <small>Optional, shown under the question.</small><input value={field.help} onChange={event => update(index, { help: event.target.value })} maxLength="200"/></label>
              {field.type === 'select' && <label className="admin-edit-full">Choices<textarea rows="3" value={(field.options || []).join('\n')} onChange={event => update(index, { options: event.target.value.split('\n') })} placeholder="One choice per line"/><small>At least two, one per line.</small></label>}
            </div>
          </li>
        ))}
      </ol>
      {fields.length < MAX_FIELDS && (
        <div className="form-builder-add">
          <label><span className="sr-only">Type of the new question</span><select value={addType} onChange={event => setAddType(event.target.value)} disabled={disabled}>{Object.entries(FIELD_TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <button type="button" className="button button-outline" onClick={() => onChange([...fields, newField(addType)])} disabled={disabled}><Plus size={15}/> Add question</button>
        </div>
      )}
    </div>
  );
}
