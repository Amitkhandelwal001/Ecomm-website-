import { useState } from 'react';

// Errors stay hidden until the first submit, then update as the user types.
function useForm(initial, validate = () => ({})) {
  const [start, setStart] = useState(initial);
  const [values, setValues] = useState(start);
  const [submitted, setSubmitted] = useState(false);

  const errors = submitted ? validate(values) : {};
  const set = (key, value) => setValues((v) => ({ ...v, [key]: value }));

  const submit = (e, onValid) => {
    e.preventDefault();
    setSubmitted(true);
    const formEl = e.currentTarget;
    if (Object.keys(validate(values)).length) {
      // Wait for the error messages to render, then jump to the first one.
      setTimeout(() => formEl.querySelector('[aria-invalid="true"]')?.focus(), 0);
      return;
    }
    onValid(values);
  };

  const reset = (next) => {
    setStart(next);
    setValues(next);
    setSubmitted(false);
  };

  const dirty = JSON.stringify(start) !== JSON.stringify(values);
  return { values, errors, dirty, submitted, set, setValues, submit, reset };
}

export default useForm;
