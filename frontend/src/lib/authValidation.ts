const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  if (!email.trim()) {
    return 'Email is required.';
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) {
    return 'Password is required.';
  }
  if (password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must contain at least one letter and one number.';
  }
  return null;
}

export function validateRegistrationFields({
  username,
  email,
  password,
}: {
  username: string;
  email: string;
  password: string;
}): string | null {
  if (!username.trim()) {
    return 'Username is required.';
  }
  if (username.trim().length < 3 || username.trim().length > 100) {
    return 'Username must be between 3 and 100 characters.';
  }

  const emailError = validateEmail(email);
  if (emailError) {
    return emailError;
  }

  return validatePassword(password);
}
