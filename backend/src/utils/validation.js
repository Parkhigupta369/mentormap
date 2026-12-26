// utils/validation.js
export function validateRegistrationInput({ name, email, password }) {
  if (!name || name.length < 3)
    throw new Error("Name must be at least 3 characters long");
  if (!email || !/^\S+@\S+\.\S+$/.test(email))
    throw new Error("Invalid email address");
  if (!password || password.length < 6)
    throw new Error("Password must be at least 6 characters long");
}

export function validateLoginInput({ email, password }) {
  if (!email || !/^\S+@\S+\.\S+$/.test(email))
    throw new Error("Invalid email address");
  if (!password)
    throw new Error("Password is required");
}
