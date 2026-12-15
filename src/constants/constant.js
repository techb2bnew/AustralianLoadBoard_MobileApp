export const APP_NAME = "Australian Load Board";
export const APP_TAGLINE = "Move freight. Find loads. Across Australia.";
export const APP_REGION = "Australia";

// Navigation route names
export const ROUTES = {
  SPLASH: "Splash",
  LOGIN: "Login",
  SIGNUP: "Signup",
  FORGOT: "ForgotPassword",
  PENDING: "PendingApproval",
};

// Mobile roles
export const ROLES = [
  { key: "sender", label: "Sender", icon: "package-variant-closed", description: "Post loads that need moving" },
  { key: "broker", label: "Broker", icon: "handshake-outline", description: "Match loads with carriers" },
  { key: "carrier", label: "Transport company", icon: "truck-outline", description: "Manage your fleet and drivers" },
  { key: "driver", label: "Driver", icon: "steering", description: "Find and run jobs" },
];

export const TEXT = {
  common: {
    or: "or",
    show: "Show",
    hide: "Hide",
  },
  login: {
    title: "Welcome back",
    subtitle: "Sign in to keep your freight moving",
    email: "Email",
    emailPlaceholder: "you@company.com",
    password: "Password",
    passwordPlaceholder: "Enter your password",
    forgot: "Forgot password?",
    button: "Sign in",
    noAccount: "New here?",
    createAccount: "Create an account",
  },
  signup: {
    title: "Create your account",
    subtitle: "Tell us how you will use the app",
    role: "Account type",
    rolePlaceholder: "Select account type",
    roleSheetTitle: "Select account type",
    name: "Full name",
    namePlaceholder: "Your name",
    email: "Email",
    emailPlaceholder: "you@company.com",
    phone: "Mobile number",
    phonePlaceholder: "04XX XXX XXX",
    password: "Password",
    passwordPlaceholder: "At least 8 characters",
    button: "Create account",
    successTitle: "Account created",
    successMessage: "Your account is under review. We will let you know once it is approved.",
    successButton: "Continue",
    haveAccount: "Already have an account?",
    signIn: "Sign in",
  },
  pending: {
    title: "Waiting for approval",
    subtitle: "Our team is checking your details. This usually takes 1 to 2 business days.",
    stepsTitle: "Your progress",
    steps: [
      { key: "created", label: "Account created", note: "Done", state: "done" },
      { key: "docs", label: "Upload your documents", note: "Licence, insurance and ABN", state: "todo" },
      { key: "review", label: "Admin review", note: "We verify what you send", state: "wait" },
      { key: "approved", label: "Approved", note: "You can start using the app", state: "wait" },
    ],
    upload: "Upload documents",
    refresh: "Refresh status",
    signOut: "Sign out",
  },
  forgot: {
    title: "Forgot password?",
    steps: ["Email", "Verify", "Reset"],
    emailTitle: "Reset your password",
    emailSubtitle: "Enter your account email and we will send you a 6-digit code",
    sendCode: "Send code",
    otpTitle: "Check your email",
    otpSubtitle: "We sent a 6-digit code to",
    otpLabel: "Verification code",
    verify: "Verify code",
    resend: "Resend code",
    resendIn: "Resend code in",
    wrongEmail: "Wrong email? Change it",
    newTitle: "Create new password",
    newSubtitle: "Your new password must be at least 8 characters",
    newPassword: "New password",
    newPasswordPlaceholder: "Enter new password",
    confirmPassword: "Confirm password",
    confirmPasswordPlaceholder: "Re-enter new password",
    reset: "Reset password",
    backToLogin: "Back to sign in",
    successTitle: "Password updated",
    successMessage: "Your password has been reset. You can now sign in with your new password.",
    successButton: "Sign in",
  },
  errors: {
    otp: "Enter the 6-digit code",
    passwordMatch: "Passwords do not match",
    required: "This field is required",
    email: "Enter a valid email address",
    phone: "Enter a valid Australian mobile number",
    passwordShort: "Password must be at least 8 characters",
    role: "Please choose your role",
  },
};
