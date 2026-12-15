import React, { useState } from "react";
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, View } from "react-native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import AppInput from "./AppInput";
import AppButton from "./AppButton";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { whiteColor, blackOpacity5, errorColor } from "../../constants/Color";

// Bottom sheet with a few text fields. fields: [{ key, label, placeholder, keyboardType, multiline, required }]
// onSubmit(values) resolves an error message string, or nothing when it worked (the parent then closes the sheet).
const FormSheet = ({ visible, title, subtitle, fields, submitText, onSubmit, onClose }) => {
  const [values, setValues] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const close = () => { setValues({}); setError(""); onClose(); };
  const submit = async () => {
    setBusy(true);
    const msg = await onSubmit(values);
    setBusy(false);
    if (msg) setError(msg); else { setValues({}); setError(""); }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView style={BaseStyle.flex} behavior="padding">
        <Pressable style={[BaseStyle.flex, { backgroundColor: blackOpacity5 }]} onPress={close} />
        <View style={{ backgroundColor: whiteColor, borderTopLeftRadius: spacings.ExtraLarge, borderTopRightRadius: spacings.ExtraLarge, padding: spacings.large + 1, paddingBottom: spacings.ExtraLarge }}>
          <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter]}>
            <AppText variant="heading" style={BaseStyle.flex}>{title}</AppText>
            <Pressable onPress={close} hitSlop={10}><AppIcon name="close" size={24} /></Pressable>
          </View>
          {subtitle ? <AppText variant="body" muted style={{ marginTop: spacings.small, marginBottom: spacings.large }}>{subtitle}</AppText> : <View style={{ height: spacings.large }} />}
          <ScrollView keyboardShouldPersistTaps="handled">
            {fields.map((f) => (
              <AppInput
                key={f.key}
                label={f.label}
                required={f.required}
                placeholder={f.placeholder}
                keyboardType={f.keyboardType}
                autoCapitalize="none"
                multiline={f.multiline}
                value={values[f.key] || ""}
                onChangeText={(v) => { setValues((s) => ({ ...s, [f.key]: v })); setError(""); }}
              />
            ))}
          </ScrollView>
          {error ? <AppText variant="caption" color={errorColor} style={{ marginBottom: spacings.normal }}>{error}</AppText> : null}
          <AppButton title={submitText} loading={busy} onPress={submit} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default FormSheet;
