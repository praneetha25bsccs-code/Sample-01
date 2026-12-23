const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email ?? '').trim());
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  const trimmedEmail = String(email ?? '').trim();
  const rawPassword = String(password ?? '');

  if (!trimmedEmail) {
    errors.email = 'Email is required.';
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!rawPassword) {
    errors.password = 'Password is required.';
  } else if (rawPassword.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}

export function validateRegisterForm({ name, email, password, confirmPassword }) {
  const errors = {};
  const trimmedName = String(name ?? '').trim();
  const trimmedEmail = String(email ?? '').trim();
  const rawPassword = String(password ?? '');
  const rawConfirm = String(confirmPassword ?? '');

  if (!trimmedName) {
    errors.name = 'Name is required.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  if (!trimmedEmail) {
    errors.email = 'Email is required.';
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!rawPassword) {
    errors.password = 'Password is required.';
  } else if (rawPassword.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!rawConfirm) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (rawPassword !== rawConfirm) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}

export function validateTaskForm({ title, category }) {
  const errors = {};
  const trimmedTitle = String(title ?? '').trim();
  const trimmedCategory = String(category ?? '').trim();

  if (!trimmedTitle) {
    errors.title = 'Task title is required.';
  } else if (trimmedTitle.length < 3) {
    errors.title = 'Task title must be at least 3 characters.';
  }

  if (!trimmedCategory) {
    errors.category = 'Please choose a category.';
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}
