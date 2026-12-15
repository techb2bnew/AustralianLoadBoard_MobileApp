import { BUSINESS_ROLES, TEXT } from "../../constants/constant";

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
// Australian mobile: 04XXXXXXXX or +614XXXXXXXX
// Keep only digits and a leading +, and stop at the longest valid number (+614XXXXXXXX = 12 characters).
export const PHONE_MAX = 12;
export const cleanPhone = (v) => {
  const t = v.replace(/[^\d+]/g, "");
  return (t.startsWith("+") ? "+" + t.slice(1).replace(/\+/g, "") : t.replace(/\+/g, "")).slice(0, PHONE_MAX);
};
// ABN is 11 digits (spaces are fine while typing). The admin panel can turn on the checksum check later.
export const ABN_MAX = 11;
export const cleanAbn = (v) => v.replace(/\D/g, "").slice(0, ABN_MAX);
export const isAbn = (v) => /^\d{11}$/.test(v.replace(/\s/g, ""));
export const isAuMobile = (v) => /^(?:\+?61|0)4\d{8}$/.test(v.replace(/\s/g, ""));

export const validateLogin = ({ email, password }) => {
  const e = {};
  if (!email.trim()) e.email = TEXT.errors.required;
  else if (!isEmail(email)) e.email = TEXT.errors.email;
  if (!password) e.password = TEXT.errors.required;
  return e;
};

export const validateSignup = ({ role, name, email, phone, password, business = "", abn = "", state = "" }) => {
  const e = validateLogin({ email, password });
  if (!role) e.role = TEXT.errors.role;
  if (!name.trim()) e.name = TEXT.errors.required;
  if (!phone.trim()) e.phone = TEXT.errors.required;
  else if (!isAuMobile(phone)) e.phone = TEXT.errors.phone;
  if (password && password.length < 8) e.password = TEXT.errors.passwordShort;
  if (role && BUSINESS_ROLES.includes(role)) {
    if (!business.trim()) e.business = TEXT.errors.required;
    if (!abn.trim()) e.abn = TEXT.errors.required;
    else if (!isAbn(abn)) e.abn = TEXT.errors.abn;
  }
  if (!state) e.state = TEXT.errors.state;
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
