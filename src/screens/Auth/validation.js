import { TEXT } from "../../constants/constant";

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
// Australian mobile: 04XXXXXXXX or +614XXXXXXXX
export const isAuMobile = (v) => /^(?:\+?61|0)4\d{8}$/.test(v.replace(/\s/g, ""));

export const validateLogin = ({ email, password }) => {
  const e = {};
  if (!email.trim()) e.email = TEXT.errors.required;
  else if (!isEmail(email)) e.email = TEXT.errors.email;
  if (!password) e.password = TEXT.errors.required;
  return e;
};

export const validateSignup = ({ role, name, email, phone, password }) => {
  const e = validateLogin({ email, password });
  if (!role) e.role = TEXT.errors.role;
  if (!name.trim()) e.name = TEXT.errors.required;
  if (!phone.trim()) e.phone = TEXT.errors.required;
  else if (!isAuMobile(phone)) e.phone = TEXT.errors.phone;
  if (password && password.length < 8) e.password = TEXT.errors.passwordShort;
  return e;
};

export const validateEmailOnly = ({ email }) => {
  const e = {};
  if (!email.trim()) e.email = TEXT.errors.required;
  else if (!isEmail(email)) e.email = TEXT.errors.email;
  return e;
};

export const validateOtp = ({ otp }) => (/^\d{6}$/.test(otp) ? {} : { otp: TEXT.errors.otp });

export const validateNewPassword = ({ password, confirm }) => {
  const e = {};
  if (!password) e.password = TEXT.errors.required;
  else if (password.length < 8) e.password = TEXT.errors.passwordShort;
  if (!confirm) e.confirm = TEXT.errors.required;
  else if (confirm !== password) e.confirm = TEXT.errors.passwordMatch;
  return e;
};
