import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { AppButton, AppInput, AppText, AuthLayout, ContactSheet } from "../../components/common";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings, style as fonts } from "../../constants/Fonts";
import { primaryColor, errorColor } from "../../constants/Color";
import { resolveStart, signIn, signOut } from "../../services/auth";
import { validateLogin } from "./validation";

const T = TEXT.login;

const Login = ({ navigation }) => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const set = (k) => (v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  const [contactOpen, setContactOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const submit = async () => {
    const e = validateLogin(form);
    setErrors(e);
    setFormError("");
    if (Object.keys(e).length) return;
    setLoading(true);
    const res = await signIn(form);
    if (res.error) { setLoading(false); setFormError(res.error); return; }
    const { route, error } = await resolveStart();
    setLoading(false);
    if (error) { setFormError(error); if (route.name === ROUTES.LOGIN) await signOut(); return; }
    navigation.reset({ index: 0, routes: [route] });
  };

  return (
    <AuthLayout title={T.title} subtitle={T.subtitle} showLogo>
      <AppInput required
        label={T.email} icon="mail-outline" placeholder={T.emailPlaceholder}
        value={form.email} onChangeText={set("email")} error={errors.email}
        keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
      />
      <AppInput required
        label={T.password} icon="lock-closed-outline" placeholder={T.passwordPlaceholder}
        value={form.password} onChangeText={set("password")} error={errors.password} secure
      />

      <Pressable onPress={() => navigation.navigate(ROUTES.FORGOT)} style={[BaseStyle.alignSelfEnd, { marginBottom: spacings.ExtraLarge }]}>
        <AppText variant="label" color={primaryColor}>{T.forgot}</AppText>
      </Pressable>

      {formError ? <AppText variant="caption" color={errorColor} style={{ marginBottom: spacings.normal }}>{formError}</AppText> : null}
      <AppButton title={T.button} onPress={submit} loading={loading} />

      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignJustifyCenter, { marginTop: spacings.ExtraLarge }]}>
        <AppText variant="body" muted>{T.noAccount} </AppText>
        <Pressable onPress={() => navigation.navigate(ROUTES.SIGNUP)}>
          <AppText variant="body" color={primaryColor} style={fonts.fontWeightMedium1x}>{T.createAccount}</AppText>
        </Pressable>
      </View>

      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignJustifyCenter, { marginTop: spacings.ExtraLarge2x }]}>
        <Pressable onPress={() => navigation.navigate(ROUTES.PRIVACY)} hitSlop={8}>
          <AppText variant="caption" muted>{TEXT.contact.privacyLink}</AppText>
        </Pressable>
        <AppText variant="caption" muted>{"   |   "}</AppText>
        <Pressable onPress={() => setContactOpen(true)} hitSlop={8}>
          <AppText variant="caption" muted>{TEXT.contact.link}</AppText>
        </Pressable>
      </View>
      <ContactSheet visible={contactOpen} onClose={() => setContactOpen(false)} />
    </AuthLayout>
  );
};

export default Login;
