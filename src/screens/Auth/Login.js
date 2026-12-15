import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { AppButton, AppInput, AppText, AuthLayout } from "../../components/common";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings, style as fonts } from "../../constants/Fonts";
import { primaryColor } from "../../constants/Color";
import { validateLogin } from "./validation";

const T = TEXT.login;

const Login = ({ navigation }) => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const set = (k) => (v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  const submit = () => {
    const e = validateLogin(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    // Supabase sign-in is wired in the next step
  };

  return (
    <AuthLayout title={T.title} subtitle={T.subtitle} showLogo>
      <AppInput
        label={T.email} icon="mail-outline" placeholder={T.emailPlaceholder}
        value={form.email} onChangeText={set("email")} error={errors.email}
        keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
      />
      <AppInput
        label={T.password} icon="lock-closed-outline" placeholder={T.passwordPlaceholder}
        value={form.password} onChangeText={set("password")} error={errors.password} secure
      />

      <Pressable onPress={() => navigation.navigate(ROUTES.FORGOT)} style={[BaseStyle.alignSelfEnd, { marginBottom: spacings.ExtraLarge }]}>
        <AppText variant="label" color={primaryColor}>{T.forgot}</AppText>
      </Pressable>

      <AppButton title={T.button} onPress={submit} />

      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignJustifyCenter, { marginTop: spacings.ExtraLarge }]}>
        <AppText variant="body" muted>{T.noAccount} </AppText>
        <Pressable onPress={() => navigation.navigate(ROUTES.SIGNUP)}>
          <AppText variant="body" color={primaryColor} style={fonts.fontWeightMedium1x}>{T.createAccount}</AppText>
        </Pressable>
      </View>
    </AuthLayout>
  );
};

export default Login;
