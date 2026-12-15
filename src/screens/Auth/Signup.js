import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { AppButton, AppInput, AppText, AuthLayout, OptionSelect, RoleSelect, SuccessModal } from "../../components/common";
import { AU_STATES, BUSINESS_ROLES, ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings, style as fonts } from "../../constants/Fonts";
import { primaryColor, errorColor } from "../../constants/Color";
import { signUp } from "../../services/auth";
import { ABN_MAX, cleanAbn, cleanPhone, PHONE_MAX, validateSignup } from "./validation";

const T = TEXT.signup;

const Signup = ({ navigation }) => {
  const [form, setForm] = useState({ role: "", name: "", business: "", abn: "", state: "", email: "", phone: "", password: "" });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const set = (k) => (v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  const submit = async () => {
    const e = validateSignup(form);
    setErrors(e);
    setFormError("");
    if (Object.keys(e).length) return;
    setLoading(true);
    const res = await signUp(form);
    setLoading(false);
    if (res.error) { setFormError(res.error); return; }
    setNeedsConfirm(res.needsConfirm);
    setDone(true);
  };

  const finish = () => {
    setDone(false);
    const route = needsConfirm ? { name: ROUTES.LOGIN } : { name: ROUTES.DOCUMENTS };
    navigation.reset({ index: 0, routes: [route] });
  };

  return (
    <AuthLayout title={T.title} subtitle={T.subtitle} onBack={() => navigation.goBack()}>
      <RoleSelect required label={T.role} value={form.role} onChange={set("role")} error={errors.role} />

      <AppInput required label={T.name} icon="person-outline" placeholder={T.namePlaceholder} value={form.name} onChangeText={set("name")} error={errors.name} />
      {BUSINESS_ROLES.includes(form.role) ? (
        <>
          <AppInput required label={T.business} icon="business-outline" placeholder={T.businessPlaceholder} value={form.business} onChangeText={set("business")} error={errors.business} />
          <AppInput required
            label={T.abn} icon="document-text-outline" placeholder={T.abnPlaceholder} value={form.abn}
            onChangeText={(v) => set("abn")(cleanAbn(v))} error={errors.abn} keyboardType="number-pad" maxLength={ABN_MAX}
          />
        </>
      ) : null}
      <OptionSelect required label={T.state} value={form.state} options={AU_STATES} placeholder={T.statePlaceholder} sheetTitle={T.stateSheetTitle} onChange={set("state")} error={errors.state} />
      <AppInput required
        label={T.email} icon="mail-outline" placeholder={T.emailPlaceholder} value={form.email} onChangeText={set("email")}
        error={errors.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
      />
      <AppInput required label={T.phone} icon="call-outline" placeholder={T.phonePlaceholder} value={form.phone} onChangeText={(v) => set("phone")(cleanPhone(v))} error={errors.phone} keyboardType="phone-pad" maxLength={PHONE_MAX} />
      <AppInput required label={T.password} icon="lock-closed-outline" placeholder={T.passwordPlaceholder} value={form.password} onChangeText={set("password")} error={errors.password} secure />

      {formError ? <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.normal }}>{formError}</AppText> : null}
      <AppButton title={T.button} onPress={submit} loading={loading} style={{ marginTop: spacings.normal }} />

      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignJustifyCenter, { marginTop: spacings.ExtraLarge }]}>
        <AppText variant="body" muted>{T.haveAccount} </AppText>
        <Pressable onPress={() => navigation.goBack()}>
          <AppText variant="body" color={primaryColor} style={fonts.fontWeightMedium1x}>{T.signIn}</AppText>
        </Pressable>
      </View>
      <SuccessModal
        visible={done}
        title={T.successTitle}
        message={needsConfirm ? T.successConfirmMessage : T.successMessage}
        buttonText={T.successButton}
        onPress={finish}
      />
    </AuthLayout>
  );
};

export default Signup;
