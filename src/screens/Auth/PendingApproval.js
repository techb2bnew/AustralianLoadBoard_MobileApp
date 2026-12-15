import React, { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { View } from "react-native";
import { AppButton, AppIcon, AppText, ScreenWrapper } from "../../components/common";
import { PENDING_AUTO_CLOSE_SECONDS, ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { getMyProfile, routeFor, signOut } from "../../services/auth";
import { getDocsState } from "../../services/documents";
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from "../../utils";
import {
  primaryColor, primarySoftColor, errorColor, whiteColor, borderColor, successColor, successSoftColor, warningColor, warningSoftColor, lightGrayColor, mediumGrayColor,
} from "../../constants/Color";

const T = TEXT.pending;

// done: green tick | todo: amber (needs action) | wait: grey
const STATE = {
  done: { bg: successColor, icon: "checkmark", color: whiteColor },
  todo: { bg: warningSoftColor, icon: "cloud-upload-outline", color: warningColor },
  wait: { bg: borderColor, icon: "ellipsis-horizontal", color: mediumGrayColor },
};

const Step = ({ step, last }) => {
  const s = STATE[step.state];
  return (
    <View style={BaseStyle.flexDirectionRow}>
      <View style={BaseStyle.alignItemsCenter}>
        <View style={[BaseStyle.alignJustifyCenter, { width: wp(9), height: wp(9), borderRadius: wp(4.5), backgroundColor: s.bg }]}>
          <AppIcon name={s.icon} size={wp(5)} color={s.color} />
        </View>
        {last ? null : <View style={{ width: 2, flex: 1, minHeight: hp(1.8), backgroundColor: step.state === "done" ? successColor : lightGrayColor }} />}
      </View>
      <View style={[BaseStyle.flex, { marginLeft: spacings.large, paddingBottom: last ? 0 : spacings.normalx }]}>
        <AppText variant="subheading" muted={step.state === "wait"}>{step.label}</AppText>
        <AppText variant="caption" muted style={{ marginTop: spacings.xxsmall }}>{step.note}</AppText>
      </View>
    </View>
  );
};

const PendingApproval = ({ navigation, route }) => {
  const status = route.params?.status || "pending";
  const reason = route.params?.reason || "";
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [docsDone, setDocsDone] = useState(false);
  const [docsKnown, setDocsKnown] = useState(false);
  const [left, setLeft] = useState(PENDING_AUTO_CLOSE_SECONDS);
  // Real progress: the documents step turns green once every required document is uploaded.
  useFocusEffect(useCallback(() => { getDocsState().then((r) => { if (!r.error) { setDocsDone(r.allDone); setDocsKnown(true); } }); }, []));
  const steps = T.steps.map((st) => (st.key === "docs" && docsDone ? { ...st, state: "done", note: T.docsDone } : st));
  const logout = useCallback(async () => {
    await signOut();
    navigation.reset({ index: 0, routes: [{ name: ROUTES.LOGIN }] });
  }, [navigation]);
  // Not approved yet: show the status, then send the person back to sign in after a few seconds.
  // While documents are still missing the screen stays, because the person has something to do here.
  const autoClose = status !== "pending" || (docsKnown && docsDone);
  useFocusEffect(useCallback(() => {
    if (!autoClose) return undefined;
    let n = PENDING_AUTO_CLOSE_SECONDS;
    setLeft(n);
    const id = setInterval(() => {
      n -= 1;
      setLeft(n);
      if (n <= 0) { clearInterval(id); logout(); }
    }, 1000);
    return () => clearInterval(id);
  }, [autoClose, logout]));
  const rejected = status === "rejected";
  const suspended = status === "suspended";
  const title = rejected ? T.rejectedTitle : suspended ? T.suspendedTitle : T.title;
  const subtitle = rejected ? T.rejectedSubtitle : suspended ? T.suspendedSubtitle : T.subtitle;

  const refresh = async () => {
    setBusy(true);
    setNote("");
    const { profile, error } = await getMyProfile();
    setBusy(false);
    if (error) { setNote(error); return; }
    if (!profile) { setNote(TEXT.errors.noProfile); return; }
    if (profile.status === "pending" && status === "pending") { setNote(T.stillPending); return; }
    navigation.reset({ index: 0, routes: [routeFor(profile)] });
  };

  return (
    <ScreenWrapper scroll>
      <View style={[BaseStyle.alignItemsCenter, { marginTop: hp(1) }]}>
        <View style={[BaseStyle.alignJustifyCenter, { width: wp(26), height: wp(26), borderRadius: wp(13), backgroundColor: primarySoftColor }]}>
          <View style={[BaseStyle.alignJustifyCenter, { width: wp(17), height: wp(17), borderRadius: wp(8.5), backgroundColor: rejected || suspended ? errorColor : primaryColor }]}>
            <AppIcon family="mci" name={rejected || suspended ? "shield-alert-outline" : "shield-check-outline"} size={wp(9.5)} color={whiteColor} />
          </View>
        </View>
        <AppText variant="title" style={[BaseStyle.textAlign, { marginTop: spacings.ExtraLarge }]}>{title}</AppText>
        <AppText variant="body" muted style={[BaseStyle.textAlign, { marginTop: spacings.normal }]}>{subtitle}</AppText>
      </View>

      {rejected || suspended ? (
        reason ? (
          <View style={[BaseStyle.borderRadius10, BaseStyle.borderWidth1, { backgroundColor: whiteColor, borderColor, padding: spacings.large, marginTop: spacings.ExtraLarge }]}>
            <AppText variant="label" muted>{T.reasonLabel}</AppText>
            <AppText variant="body" style={{ marginTop: spacings.small }}>{reason}</AppText>
          </View>
        ) : null
      ) : (
        <View style={[BaseStyle.borderRadius10, BaseStyle.borderWidth1, { backgroundColor: whiteColor, borderColor, padding: spacings.large, marginTop: spacings.ExtraLarge }]}>
          <AppText variant="label" muted style={{ marginBottom: spacings.large }}>{T.stepsTitle}</AppText>
          {steps.map((s, i) => <Step key={s.key} step={s} last={i === steps.length - 1} />)}
        </View>
      )}

      <View style={[BaseStyle.flex, BaseStyle.justifyContentEnd, { paddingTop: spacings.ExtraLarge }]}>
        {note ? <AppText variant="caption" muted style={[BaseStyle.textAlign, { marginBottom: spacings.normal }]}>{note}</AppText> : null}
        {autoClose ? <AppText variant="caption" color={primaryColor} style={[BaseStyle.textAlign, { marginBottom: spacings.normal }]}>{T.autoBack(Math.max(left, 0))}</AppText> : null}
        {status === "pending" && !docsDone ? <AppButton title={T.upload} icon="cloud-upload-outline" onPress={() => navigation.navigate(ROUTES.DOCUMENTS, { fromPending: true })} /> : null}
        <AppButton title={T.refresh} icon="refresh" variant="outline" loading={busy} onPress={refresh} style={{ marginTop: status === "pending" && !docsDone ? spacings.normalx : 0 }} />
        <AppButton title={T.signOut} variant="ghost" onPress={logout} style={{ marginTop: spacings.normal }} />
      </View>
    </ScreenWrapper>
  );
};

export default PendingApproval;
