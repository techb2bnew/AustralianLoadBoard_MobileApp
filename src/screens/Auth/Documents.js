import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, View } from "react-native";
import { AppButton, AppIcon, AppText, ScreenWrapper } from "../../components/common";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import {
  primaryColor, primarySoftColor, whiteColor, borderColor, successColor, successSoftColor,
  warningColor, warningSoftColor, errorColor, errorSoftColor, mediumGrayColor, lightGrayColor,
} from "../../constants/Color";
import { getDocsState, pickImage, uploadDocument } from "../../services/documents";

const T = TEXT.docs;

// state -> look of the row
const LOOK = {
  missing: { icon: "cloud-upload-outline", bg: lightGrayColor, color: mediumGrayColor },
  pending: { icon: "time-outline", bg: warningSoftColor, color: warningColor },
  verified: { icon: "checkmark", bg: successSoftColor, color: successColor },
  rejected: { icon: "alert-circle-outline", bg: errorSoftColor, color: errorColor },
};

const Row = ({ item, busy, onPress }) => {
  const look = LOOK[item.state];
  return (
    <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.borderRadius10, BaseStyle.borderWidth1, { backgroundColor: whiteColor, borderColor, padding: spacings.large, marginBottom: spacings.normalx }]}>
      <View style={[BaseStyle.alignJustifyCenter, { width: wp(11), height: wp(11), borderRadius: wp(5.5), backgroundColor: look.bg }]}>
        <AppIcon name={look.icon} size={wp(5.5)} color={look.color} />
      </View>
      <View style={[BaseStyle.flex, { marginLeft: spacings.large }]}>
        <AppText variant="subheading">{item.label}</AppText>
        <AppText variant="caption" color={look.color} style={{ marginTop: spacings.xxsmall }}>{T.states[item.state]}</AppText>
      </View>
      {item.canUpload ? (
        busy ? <ActivityIndicator color={primaryColor} /> : (
          <Pressable onPress={onPress} style={[BaseStyle.borderRadius10, { backgroundColor: primarySoftColor, paddingHorizontal: spacings.large, paddingVertical: spacings.normal }]}>
            <AppText variant="label" color={primaryColor}>{item.state === "rejected" ? T.replace : T.upload}</AppText>
          </Pressable>
        )
      ) : null}
    </View>
  );
};

const Documents = ({ navigation, route }) => {
  const fromProfile = route.params?.fromProfile;
  const fromPending = route.params?.fromPending || fromProfile;
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [busyKind, setBusyKind] = useState("");
  const [rowError, setRowError] = useState("");

  const load = useCallback(async () => {
    const res = await getDocsState();
    if (res.error) setLoadError(res.error); else { setLoadError(""); setData(res); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const add = (item) => {
    const run = async (source) => {
      setRowError("");
      const picked = await pickImage(source);
      if (picked.cancelled) return;
      if (picked.error) { setRowError(picked.error); return; }
      setBusyKind(item.kind);
      const res = await uploadDocument(data.profile.id, item.kind, picked.asset);
      setBusyKind("");
      if (res.error) setRowError(res.error); else load();
    };
    Alert.alert(item.label, T.pickTitle, [
      { text: T.camera, onPress: () => run("camera") },
      { text: T.gallery, onPress: () => run("gallery") },
      { text: T.cancel, style: "cancel" },
    ]);
  };

  const next = () => navigation.reset({ index: 0, routes: [{ name: ROUTES.PENDING, params: { status: "pending", name: data.profile.full_name } }] });

  return (
    <ScreenWrapper scroll>
      <View style={{ marginTop: spacings.large }}>
        <AppText variant="title">{T.title}</AppText>
        <AppText variant="body" muted style={{ marginTop: spacings.normal, marginBottom: spacings.ExtraLarge }}>{T.subtitle}</AppText>
      </View>

      {!data && !loadError ? <ActivityIndicator color={primaryColor} style={{ marginTop: spacings.ExtraLarge }} /> : null}
      {loadError ? <AppText variant="body" color={errorColor}>{loadError}</AppText> : null}
      {data && data.total === 0 ? <AppText variant="body" muted>{T.none}</AppText> : null}
      {data ? data.items.map((it) => <Row key={it.kind} item={it} busy={busyKind === it.kind} onPress={() => add(it)} />) : null}
      {rowError ? <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.small }}>{rowError}</AppText> : null}

      <View style={[BaseStyle.flex, BaseStyle.justifyContentEnd, { paddingTop: spacings.ExtraLarge }]}>
        {data && data.total > 0 ? <AppText variant="caption" muted style={[BaseStyle.textAlign, { marginBottom: spacings.normal }]}>{data.allDone || fromProfile ? "" : T.waitAll} {T.progress(data.done, data.total)}</AppText> : null}
        {fromProfile ? null : <AppButton title={T.next} onPress={next} disabled={!data || !data.allDone} />}
        {fromPending ? <AppButton title={T.back} variant="ghost" onPress={() => navigation.goBack()} style={{ marginTop: spacings.normal }} /> : null}
      </View>
    </ScreenWrapper>
  );
};

export default Documents;
