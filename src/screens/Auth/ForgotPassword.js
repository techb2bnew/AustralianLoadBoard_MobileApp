import React, { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { AppButton, AppInput, AppText, AuthLayout, OtpInput, StepBar, SuccessModal } from "../../components/common";
import { TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings, style as fonts } from "../../constants/Fonts";
import { errorColor, primaryColor } from "../../constants/Color";
import { sendResetCode, setNewPassword, verifyResetCode } from "../../services/auth";
import { validateEmailOnly, validateNewPassword, validateOtp } from "./validation";

const T = TEXT.forgot;
const RESEND_SECONDS = 30;

// Step 0: email -> 1: code -> 2: new password -> success modal
const ForgotPassword = ({ navigation }) => {
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  // Validate, then run the server call; stay on the step and show the message if it fails.
  const run = async (errs, call, go) => {
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length) return;
    setLoading(true);
    const res = await call();
    setLoading(false);
    if (res.error) { setFormError(res.error); return; }
    go();
  };

  const sendCode = () => run(validateEmailOnly({ email }), () => sendResetCode(email), () => { setOtp(""); setStep(1); setSeconds(RESEND_SECONDS); });
  const verify = () => run(validateOtp({ otp }), () => verifyResetCode(email, otp), () => setStep(2));
  const reset = () => run(validateNewPassword({ password, confirm }), () => setNewPassword(password), () => setDone(true));
  const resend = async () => {
    setFormError("");
    setLoading(true);
    const res = await sendResetCode(email);
    setLoading(false);
    if (res.error) { setFormError(res.error); return; }
    setOtp("");
    setSeconds(RESEND_SECONDS);
  };

  const back = () => {
    setErrors({});
    setFormError("");
    if (step === 0) navigation.goBack();
    else if (step === 2) setStep(0); // the code is already used; start again
    else setStep(step - 1);
  };

  const head = [
    { title: T.emailTitle, subtitle: T.emailSubtitle },
    { title: T.otpTitle, subtitle: `${T.otpSubtitle} ${email.trim()}` },
    { title: T.newTitle, subtitle: T.newSubtitle },
  ][step];

  return (
    <AuthLayout title={head.title} subtitle={head.subtitle} onBack={back}>
      <StepBar steps={T.steps} current={step} />
      {formError ? <AppText variant="caption" color={errorColor} style={{ marginBottom: spacings.normal }}>{formError}</AppText> : null}

      {step === 0 ? (
        <>
          <AppInput required
            label={TEXT.login.email} icon="mail-outline" placeholder={TEXT.login.emailPlaceholder}
            value={email} onChangeText={(v) => { setEmail(v); setErrors({}); }} error={errors.email}
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
          />
          <AppButton title={T.sendCode} onPress={sendCode} loading={loading} style={{ marginTop: spacings.normal }} />
        </>
      ) : null}

      {step === 1 ? (
        <>
          <AppText variant="label" style={{ marginBottom: spacings.normal }}>{T.otpLabel}</AppText>
          <OtpInput value={otp} onChange={(v) => { setOtp(v); setErrors({}); }} error={errors.otp} />
          <AppButton title={T.verify} onPress={verify} loading={loading} />
          <View style={[BaseStyle.alignItemsCenter, { marginTop: spacings.ExtraLarge }]}>
            {seconds > 0 ? (
              <AppText variant="body" muted>{`${T.resendIn} 0:${String(seconds).padStart(2, "0")}`}</AppText>
            ) : (
              <Pressable onPress={resend}><AppText variant="body" color={primaryColor} style={fonts.fontWeightMedium1x}>{T.resend}</AppText></Pressable>
            )}
            <Pressable onPress={back} style={{ marginTop: spacings.large }}>
              <AppText variant="label" muted>{T.wrongEmail}</AppText>
            </Pressable>
          </View>
        </>
      ) : null}

      {step === 2 ? (
        <>
          <AppInput required
            label={T.newPassword} icon="lock-closed-outline" placeholder={T.newPasswordPlaceholder}
            value={password} onChangeText={(v) => { setPassword(v); setErrors({}); }} error={errors.password} secure
          />
          <AppInput required
            label={T.confirmPassword} icon="lock-closed-outline" placeholder={T.confirmPasswordPlaceholder}
            value={confirm} onChangeText={(v) => { setConfirm(v); setErrors({}); }} error={errors.confirm} secure
          />
          <AppButton title={T.reset} onPress={reset} loading={loading} style={{ marginTop: spacings.normal }} />
        </>
      ) : null}

      <SuccessModal
        visible={done}
        title={T.successTitle}
        message={T.successMessage}
        buttonText={T.successButton}
        onPress={() => { setDone(false); navigation.popToTop(); }}
      />
    </AuthLayout>
  );
};

export default ForgotPassword;
