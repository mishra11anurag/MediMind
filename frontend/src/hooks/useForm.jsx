import { useState, useCallback } from 'react';

export const useForm = (initialValues = {}, validate) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setValues(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  }, [errors]);

  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true,
    }));

    if (validate) {
      const fieldErrors = validate({ ...values, [name]: e.target.value });
      if (fieldErrors[name]) {
        setErrors(prev => ({
          ...prev,
          [name]: fieldErrors[name],
        }));
      }
    }
  }, [values, validate]);

  const handleSubmit = useCallback(async (onSubmit) => {
    setIsSubmitting(true);
    const validationErrors = validate ? validate(values) : {};

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return false;
    }

    try {
      await onSubmit(values);
      return true;
    } catch (err) {
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [values, validate]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const setFieldError = useCallback((name, error) => {
    setErrors(prev => ({
      ...prev,
      [name]: error,
    }));
  }, []);

  const setFieldValue = useCallback((name, value) => {
    setValues(prev => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    setFieldError,
    setFieldValue,
    setErrors,
    setValues,
  };
};

// Validation helpers
export const validators = {
  required: (message = 'This field is required') => (value) =>
    !value || (typeof value === 'string' && !value.trim()) ? message : '',

  email: (message = 'Please enter a valid email address') => (value) =>
    value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? message : '',

  minLength: (min, message = `Must be at least ${min} characters`) => (value) =>
    value && value.length < min ? message : '',

  maxLength: (max, message = `Must be no more than ${max} characters`) => (value) =>
    value && value.length > max ? message : '',

  match: (field, message = 'Fields do not match') => (value, allValues) =>
    value !== allValues[field] ? message : '',

  passwordStrength: (message = 'Password must contain at least 8 characters, one uppercase, one lowercase, and one number') => (value) =>
    value && !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}/.test(value) ? message : '',
};

export const createValidator = (schema) => (values) => {
  const errors = {};
  Object.keys(schema).forEach(field => {
    const validator = schema[field];
    const error = validator(values[field], values);
    if (error) {
      errors[field] = error;
    }
  });
  return errors;
};