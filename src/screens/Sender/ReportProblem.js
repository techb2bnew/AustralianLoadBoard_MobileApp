import React, { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { AppButton, AppIcon, AppText, FieldLabel, ScreenWrapper, SuccessModal } from "../../components/common";
import { TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings, style as fonts } from "../../constants/Fonts";
import { reportLoad } from "../../services/reports";
import { primaryColor, whiteColor, borderColor, errorColor, inkColor, mediumGrayColor } from "../../constants/Color";

const T = TEXT.sender.report;

// Shared by every role: report the other side of a booked load
const ReportProblem = ({ navigation, route }) => {
  const { loadId } = route.params;
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    if (reason.trim().length < 10) { setError(T.tooShort); return; }
    setError("");
    setBusy(true);
    const res = await reportLoad(loadId, reason.trim());
    setBusy(false);
    if (res.error) setError(res.error); else setDone(true);
  };

  return (
    <ScreenWrapper scroll>
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginBottom: spacings.large }]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={[BaseStyle.alignJustifyCenter, local.back]}>
          <AppIcon name="arrow-back" size={22} color={primaryColor} />
        </Pressable>
        <AppText variant="heading" style={{ marginLeft: spacings.large }}>{T.title}</AppText>
      </View>
      <AppText variant="body" muted style={{ marginBottom: spacings.large }}>{T.sub}</AppText>
      <AppText variant="caption" muted style={{ marginBottom: spacings.ExtraLarge }}>{T.about} {loadId}</AppText>

      <FieldLabel label={T.reason} required />
      <TextInput
        value={reason}
        onChangeText={(v) => { setReason(v); setError(""); }}
        placeholder={T.placeholder}
        placeholderTextColor={mediumGrayColor}
        multiline
        maxLength={500}
        textAlignVertical="top"
        style={[fonts.fontSizeNormal1x, local.box, { borderColor: error ? errorColor : borderColor }]}
      />
      <AppText variant="caption" muted style={[BaseStyle.alignSelfEnd, { marginTop: spacings.xsmall }]}>{reason.length}/500</AppText>
      {error ? <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.small }}>{error}</AppText> : null}

      <View style={{ marginTop: spacings.ExtraLarge }}>
        <AppButton title={T.submit} icon="send-outline" loading={busy} onPress={submit} />
      </View>
      <SuccessModal visible={done} title={T.sent} message={T.sentMsg} buttonText={T.ok} onPress={() => { setDone(false); navigation.goBack(); }} />
    </ScreenWrapper>
  );
};

const local = {
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: whiteColor, borderWidth: 1, borderColor },
  box: { minHeight: 150, backgroundColor: whiteColor, borderWidth: 1, borderRadius: 12, padding: spacings.large, color: inkColor },
};

export default ReportProblem;
