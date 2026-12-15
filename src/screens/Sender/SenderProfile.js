import React, { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AppIcon, AppText, ConfirmDialog, HeaderBand } from "../../components/common";
import { BaseStyle } from "../../constants/Style";
import { AU_STATES, ROLES, ROUTES, TEXT } from "../../constants/constant";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { getFullProfile, deleteMyAccount } from "../../services/profile";
import { getDocsState } from "../../services/documents";
import { signOut } from "../../services/auth";
import { formatAbn } from "../../services/loads";
import {
  primaryColor, primarySoftColor, whiteColor, whiteOpacity2, borderColor, errorColor, errorSoftColor, successColor, successSoftColor, warningColor, warningSoftColor, backgroundColor,
} from "../../constants/Color";

const T = TEXT.sender.profile;
// "VIC" -> "Victoria"
const stateName = (key) => AU_STATES.find((x) => x.key === key)?.label || key;
const initials = (name = "") => name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
const STATUS_TONE = { verified: [successSoftColor, successColor], pending: [warningSoftColor, warningColor] };

const CARD = { backgroundColor: whiteColor, paddingHorizontal: spacings.large, borderRadius: spacings.large, shadowColor: "#0F172A", shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 };

// One line in a card: icon tile, label, value. With onPress it is a tappable row with an arrow.
const Row = ({ icon, label, value, last, onPress, tone = primaryColor, soft = primarySoftColor }) => (
  <Pressable
    onPress={onPress}
    disabled={!onPress}
    style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { paddingVertical: spacings.large, borderBottomWidth: last ? 0 : 1, borderColor }]}
  >
    <View style={[BaseStyle.alignJustifyCenter, { width: wp(10), height: wp(10), borderRadius: wp(3), backgroundColor: soft }]}>
      <AppIcon name={icon} size={wp(5)} color={tone} />
    </View>
    <View style={[BaseStyle.flex, { marginLeft: spacings.large }]}>
      {value !== undefined ? <AppText variant="caption" muted>{label}</AppText> : null}
      <AppText variant="subheading" color={onPress && value === undefined ? (tone === primaryColor ? undefined : tone) : undefined} style={value !== undefined ? { marginTop: spacings.xxsmall } : null} numberOfLines={1}>{value !== undefined ? (value || "-") : label}</AppText>
    </View>
    {onPress ? <AppIcon name="chevron-forward" size={20} /> : null}
  </Pressable>
);

const Heading = ({ children }) => <AppText variant="subheading" style={{ marginTop: spacings.ExtraLarge, marginBottom: spacings.normal }}>{children}</AppText>;

const SenderProfile = ({ navigation }) => {
  const [p, setP] = useState(null);
  const [company, setCompany] = useState(null);
  const [docs, setDocs] = useState(null);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useFocusEffect(useCallback(() => {
    getFullProfile().then((r) => { if (r.error) setError(r.error); else { setError(""); setP(r.profile); setCompany(r.company); } });
    getDocsState().then((r) => { if (!r.error) setDocs({ verified: r.items.filter((i) => i.state === "verified").length, total: r.total }); });
  }, []));

  const toLogin = () => navigation.getParent()?.reset({ index: 0, routes: [{ name: ROUTES.LOGIN }] });
  const logout = async () => { setBusy(true); await signOut(); setBusy(false); setDialog(""); toLogin(); };
  const remove = async () => {
    setBusy(true);
    const res = await deleteMyAccount();
    setBusy(false);
    setDialog("");
    if (res.error) { setDeleteError(res.error); return; }
    toLogin();
  };

  const roleLabel = p ? ROLES.find((r) => r.key === p.role)?.label : "";
  const [stBg, stFg] = STATUS_TONE[p?.status] || STATUS_TONE.pending;

  return (
    <View style={[BaseStyle.flex, { backgroundColor }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacings.ExtraLarge2x }}>
        <HeaderBand extra={spacings.ExtraLarge}>
          <View style={BaseStyle.alignItemsCenter}>
            <View style={[BaseStyle.alignJustifyCenter, { width: wp(24), height: wp(24), borderRadius: wp(12), backgroundColor: whiteColor, borderWidth: 4, borderColor: whiteOpacity2 }]}>
              <AppText variant="title" color={primaryColor}>{p ? initials(p.full_name) : ""}</AppText>
            </View>
            <AppText variant="title" color={whiteColor} style={{ marginTop: spacings.large }} numberOfLines={1}>{p?.full_name || " "}</AppText>
            <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginTop: spacings.normal }]}>
              {roleLabel ? (
                <View style={{ backgroundColor: whiteOpacity2, borderRadius: spacings.ExtraLarge, paddingHorizontal: spacings.large, paddingVertical: spacings.xsmall, marginRight: spacings.normal }}>
                  <AppText variant="caption" color={whiteColor}>{roleLabel}</AppText>
                </View>
              ) : null}
              {p?.status ? (
                <View style={{ backgroundColor: stBg, borderRadius: spacings.ExtraLarge, paddingHorizontal: spacings.large, paddingVertical: spacings.xsmall }}>
                  <AppText variant="caption" color={stFg}>{p.status[0].toUpperCase() + p.status.slice(1)}</AppText>
                </View>
              ) : null}
            </View>
          </View>
        </HeaderBand>

        <View style={{ paddingHorizontal: spacings.ExtraLarge, marginTop: -spacings.ExtraLarge }}>
          <View style={CARD}>
            {!p && !error ? <ActivityIndicator color={primaryColor} style={{ marginVertical: spacings.ExtraLarge }} /> : null}
            {error ? <AppText variant="body" color={errorColor} style={{ paddingVertical: spacings.large }}>{error}</AppText> : null}
            {p ? (
              <>
                <Row icon="mail-outline" label={T.email} value={p.email} />
                <Row icon="call-outline" label={T.phone} value={p.phone} />
                <Row icon="location-outline" label={T.state} value={stateName(p.state)} last />
              </>
            ) : null}
          </View>

          {company ? (
            <>
              <Heading>{T.business}</Heading>
              <View style={CARD}>
                <Row icon="business-outline" label={T.businessName} value={company.name} />
                <Row icon="document-text-outline" label={T.abn} value={formatAbn(company.abn)} last />
              </View>
            </>
          ) : null}

          <View style={[CARD, { marginTop: spacings.ExtraLarge }]}>
            <Row icon="create-outline" label={T.editBtn} onPress={() => navigation.navigate(ROUTES.EDIT_PROFILE)} />
            <Row icon="folder-open-outline" label={T.documents} value={docs ? T.documentsSub(docs.verified, docs.total) : ""} onPress={() => navigation.navigate(ROUTES.DOCUMENTS, { fromProfile: true })} />
            <Row icon="shield-checkmark-outline" label={T.privacy} onPress={() => navigation.navigate(ROUTES.PRIVACY)} last />
          </View>

          <View style={[CARD, { marginTop: spacings.ExtraLarge }]}>
            <Row icon="log-out-outline" label={T.signOut} onPress={() => setDialog("signout")} tone={errorColor} soft={errorSoftColor} />
            <Row icon="trash-outline" label={T.deleteAccount} onPress={() => { setDeleteError(""); setDialog("delete"); }} tone={errorColor} soft={errorSoftColor} last />
          </View>
          {deleteError ? <AppText variant="caption" color={errorColor} style={[BaseStyle.textAlign, { marginTop: spacings.large }]}>{deleteError}</AppText> : null}
        </View>
      </ScrollView>

      <ConfirmDialog visible={dialog === "signout"} title={T.signOutTitle} message={T.signOutMsg} confirmText={T.signOut} cancelText={T.cancel} icon="log-out-outline" loading={busy} onConfirm={logout} onCancel={() => setDialog("")} />
      <ConfirmDialog visible={dialog === "delete"} danger title={T.deleteTitle} message={T.deleteMsg} confirmText={T.deleteYes} cancelText={T.cancel} loading={busy} onConfirm={remove} onCancel={() => setDialog("")} />
    </View>
  );
};

export default SenderProfile;
