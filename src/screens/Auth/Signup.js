import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { AppButton, AppInput, AppText, AuthLayout, RoleSelect, SuccessModal } from "../../components/common";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings, style as fonts } from "../../constants/Fonts";
import { primaryColor } from "../../constants/Color";
import { validateSignup } from "./validation";

const T = TEXT.signup;

const Signup = ({ navigation }) => {
  const [form, setForm] = useState({ role: "", name: "", email: "", phone: "", password: "" });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const set = (k) => (v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  const submit = () => {
    const e = validateSignup(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    // Supabase sign-up is wired in the next step
    setDone(true);
  };

  return (
    <AuthLayout title={T.title} subtitle={T.subtitle} onBack={() => navigation.goBack()}>
      <RoleSelect label={T.role} value={form.role} onChange={set("role")} error={errors.role} />

      <AppInput label={T.name} icon="person-outline" placeholder={T.namePlaceholder} value={form.name} onChangeText={set("name")} error={errors.name} />
      <AppInput
        label={T.email} icon="mail-outline" placeholder={T.emailPlaceholder} value={form.email} onChangeText={set("email")}
        error={errors.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
      />
      <AppInput label={T.phone} icon="call-outline" placeholder={T.phonePlaceholder} value={form.phone} onChangeText={set("phone")} error={errors.phone} keyboardType="phone-pad" />
      <AppInput label={T.password} icon="lock-closed-outline" placeholder={T.passwordPlaceholder} value={form.password} onChangeText={set("password")} error={errors.password} secure />

      <AppButton title={T.button} onPress={submit} style={{ marginTop: spacings.normal }} />

      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignJustifyCenter, { marginTop: spacings.ExtraLarge }]}>
        <AppText variant="body" muted>{T.haveAccount} </AppText>
        <Pressable onPress={() => navigation.goBack()}>
          <AppText variant="body" color={primaryColor} style={fonts.fontWeightMedium1x}>{T.signIn}</AppText>
        </Pressable>
      </View>
      <SuccessModal
        visible={done}
        title={T.successTitle}
        message={T.successMessage}
        buttonText={T.successButton}
        onPress={() => { setDone(false); navigation.reset({ index: 0, routes: [{ name: ROUTES.PENDING }] }); }}
      />
    </AuthLayout>
  );
};

export default Signup;
