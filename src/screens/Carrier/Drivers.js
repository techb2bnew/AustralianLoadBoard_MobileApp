import React, { useCallback, useState } from "react";
import useLive from "../../hooks/useLive";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AppButton, AppIcon, AppText, ConfirmDialog, EmptyLoads, FormSheet, HeaderBand, SuccessModal } from "../../components/common";
import { TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { addDriver, getDrivers, removeDriver } from "../../services/offers";
import { primaryColor, primarySoftColor, whiteColor, whiteOpacity7, borderColor, errorColor, backgroundColor } from "../../constants/Color";

const T = TEXT.carrier;
const FIELDS = [{ key: "email", label: T.email, placeholder: T.emailPlaceholder, keyboardType: "email-address", required: true }];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const initials = (n = "") => n.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

const Drivers = () => {
  const [drivers, setDrivers] = useState(null);
  const [error, setError] = useState("");
  const [sheet, setSheet] = useState(false);
  const [added, setAdded] = useState("");
  const [askRemove, setAskRemove] = useState(null);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const res = await getDrivers();
    if (res.error) setError(res.error); else { setError(""); setDrivers(res.drivers); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLive(["profiles"], load);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const add = async (v) => {
    const email = (v.email || "").trim();
    if (!EMAIL.test(email)) return T.emailError;
    const res = await addDriver(email);
    if (res.error) return res.error;
    setSheet(false);
    setAdded(res.data);
    load();
    return "";
  };
  const remove = async () => {
    setBusy(true);
    const res = await removeDriver(askRemove.id);
    setBusy(false);
    setAskRemove(null);
    if (res.error) setError(res.error); else { setError(""); load(); }
  };

  return (
    <View style={[BaseStyle.flex, { backgroundColor }]}>
      <HeaderBand>
        <AppText variant="title" color={whiteColor}>{T.driversTitle}</AppText>
        <AppText variant="body" color={whiteOpacity7} style={{ marginTop: spacings.xsmall }}>{drivers ? T.driversSub(drivers.length) : " "}</AppText>
      </HeaderBand>
      <ScrollView
        contentContainerStyle={{ padding: spacings.large + 1, paddingTop: spacings.ExtraLarge, paddingBottom: spacings.ExtraLarge2x, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} />}
      >
        <AppButton title={T.addDriver} icon="person-add-outline" onPress={() => setSheet(true)} />
        <View style={{ height: spacings.ExtraLarge }} />
        {!drivers && !error ? <ActivityIndicator color={primaryColor} /> : null}
        {error ? <AppText variant="body" color={errorColor} style={{ marginBottom: spacings.large }}>{error}</AppText> : null}
        {drivers && drivers.length === 0 ? <EmptyLoads title={T.noDrivers.title} subtitle={T.noDrivers.sub} /> : null}
        {(drivers || []).map((d) => (
          <View key={d.id} style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.borderRadius10, BaseStyle.borderWidth1, { backgroundColor: whiteColor, borderColor, padding: spacings.large, marginBottom: spacings.normalx }]}>
            <View style={[BaseStyle.alignJustifyCenter, { width: wp(12), height: wp(12), borderRadius: wp(4), backgroundColor: primarySoftColor }]}>
              <AppText variant="subheading" color={primaryColor}>{initials(d.full_name)}</AppText>
            </View>
            <View style={[BaseStyle.flex, { marginLeft: spacings.large }]}>
              <AppText variant="subheading">{d.full_name}</AppText>
              <AppText variant="caption" muted>{d.phone || d.email}</AppText>
            </View>
            <Pressable onPress={() => setAskRemove(d)} hitSlop={10}><AppIcon name="trash-outline" size={22} color={errorColor} /></Pressable>
          </View>
        ))}
      </ScrollView>
      <FormSheet visible={sheet} title={T.addTitle} subtitle={T.addSub} fields={FIELDS} submitText={T.add} onSubmit={add} onClose={() => setSheet(false)} />
      <SuccessModal visible={!!added} title={T.driverAdded} message={T.driverAddedMsg(added)} buttonText={TEXT.offers.ok} onPress={() => setAdded("")} />
      <ConfirmDialog visible={!!askRemove} danger title={T.removeTitle} message={T.removeMsg} confirmText={T.removeYes} cancelText={TEXT.offers.cancel} loading={busy} onConfirm={remove} onCancel={() => setAskRemove(null)} />
    </View>
  );
};

export default Drivers;
