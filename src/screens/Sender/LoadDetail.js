import React, { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AppButton, AppIcon, AppText, ConfirmDialog, ScreenWrapper, StatusPill } from "../../components/common";
import { JOB_STEPS, TEXT, TRUCK_TYPES } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { getLoad, money, prettyDate, removeLoad } from "../../services/loads";
import { primaryColor, primarySoftColor, whiteColor, borderColor, errorColor, errorSoftColor, successColor, lightGrayColor, mediumGrayColor } from "../../constants/Color";

const T = TEXT.sender.detail;

const Row = ({ label, value }) => (value ? (
  <View style={[BaseStyle.flexDirectionRow, { paddingVertical: spacings.normalx, borderBottomWidth: 1, borderColor }]}>
    <AppText variant="label" muted style={{ width: "34%" }}>{label}</AppText>
    <AppText variant="body" style={BaseStyle.flex}>{value}</AppText>
  </View>
) : null);

const stamp = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${prettyDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`)} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

// Vertical timeline of the job: Booked -> ... -> ePOD submitted
const Tracking = ({ booking }) => (
  <View style={{ marginTop: spacings.ExtraLarge2x }}>
    <AppText variant="heading" style={{ marginBottom: spacings.large }}>{T.tracking}</AppText>
    {booking ? (
      <View style={[BaseStyle.borderRadius10, { backgroundColor: whiteColor, borderRadius: spacings.large, padding: spacings.large, borderWidth: 1, borderColor }]}>
        <Row label={T.carrier} value={booking.carrier} />
        <Row label={T.booking} value={booking.id} />
        <Row label={T.agreed} value={booking.agreed_rate != null ? money(booking.agreed_rate) : ""} />
        <View style={{ marginTop: spacings.large }}>
          {JOB_STEPS.map((label, i) => {
            const done = i <= booking.step;
            const current = i === booking.step;
            const at = booking.events.find((e) => e.step === i)?.at;
            return (
              <View key={label} style={BaseStyle.flexDirectionRow}>
                <View style={BaseStyle.alignItemsCenter}>
                  <View style={[BaseStyle.alignJustifyCenter, { width: 26, height: 26, borderRadius: 13, backgroundColor: done ? (current ? primaryColor : successColor) : lightGrayColor }]}>
                    {done ? <AppIcon name="checkmark" size={16} color={whiteColor} /> : null}
                  </View>
                  {i < JOB_STEPS.length - 1 ? <View style={{ width: 2, height: 26, backgroundColor: i < booking.step ? successColor : lightGrayColor }} /> : null}
                </View>
                <View style={{ marginLeft: spacings.large, paddingBottom: spacings.normal }}>
                  <AppText variant="subheading" color={done ? undefined : mediumGrayColor}>{label}</AppText>
                  {at ? <AppText variant="caption" muted>{stamp(at)}</AppText> : null}
                </View>
              </View>
            );
          })}
        </View>
      </View>
    ) : (
      <View style={{ backgroundColor: primarySoftColor, borderRadius: spacings.large, padding: spacings.large }}>
        <AppText variant="body" muted style={BaseStyle.textAlign}>{T.noBooking}</AppText>
      </View>
    )}
  </View>
);

const LoadDetail = ({ navigation, route }) => {
  const { id } = route.params;
  const [load, setLoad] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [askRemove, setAskRemove] = useState(false);
  const [removeError, setRemoveError] = useState("");

  const fetchLoad = useCallback(async () => {
    const res = await getLoad(id);
    if (res.error) setError(T.loadFailed); else { setError(""); setLoad(res.load); }
  }, [id]);
  useFocusEffect(useCallback(() => { fetchLoad(); }, [fetchLoad]));

  const remove = async () => {
    setBusy(true);
    const res = await removeLoad(id);
    setBusy(false);
    if (res.error) { setRemoveError(res.error); setAskRemove(false); return; }
    setAskRemove(false);
    navigation.goBack();
  };

  const size = load ? [load.weight_kg && `${load.weight_kg.toLocaleString("en-AU")} kg`, load.pallets && `${load.pallets} pallets`, load.litres && `${load.litres.toLocaleString("en-AU")} L`].filter(Boolean).join(" · ") : "";
  const truck = load?.truck_type ? TRUCK_TYPES.find((t) => t.key === load.truck_type)?.label || load.truck_type : "";

  return (
    <ScreenWrapper scroll>
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginBottom: spacings.large }]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={[BaseStyle.alignJustifyCenter, { width: 40, height: 40, borderRadius: 20, backgroundColor: whiteColor, borderWidth: 1, borderColor }]}>
          <AppIcon name="arrow-back" size={22} color={primaryColor} />
        </Pressable>
        <AppText variant="heading" style={{ marginLeft: spacings.large }}>{T.title}</AppText>
      </View>

      {!load && !error ? <ActivityIndicator color={primaryColor} style={{ marginTop: spacings.ExtraLarge2x }} /> : null}
      {error ? (
        <View style={BaseStyle.alignItemsCenter}>
          <AppText variant="body" color={errorColor} style={[BaseStyle.textAlign, { marginBottom: spacings.large }]}>{error}</AppText>
          <AppButton title={T.retry} variant="outline" onPress={fetchLoad} />
        </View>
      ) : null}

      {load ? (
        <>
          <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.justifyContentSpaceBetween]}>
            <AppText variant="caption" muted>{load.id}</AppText>
            <StatusPill status={load.status} />
          </View>
          <AppText variant="title" style={{ marginTop: spacings.normal }}>{load.from_place}</AppText>
          <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginVertical: spacings.small }]}>
            <AppIcon name="arrow-down" size={20} color={primaryColor} />
            <AppText variant="label" muted style={{ marginLeft: spacings.small }}>{T.route}</AppText>
          </View>
          <AppText variant="title" style={{ marginBottom: spacings.ExtraLarge }}>{load.to_place}</AppText>

          <Row label={T.category} value={load.category} />
          <Row label={T.pickup} value={prettyDate(load.pickup_date)} />
          <Row label={T.delivery} value={prettyDate(load.delivery_date)} />
          <Row label={T.truck} value={truck} />
          <Row label={T.size} value={size} />
          <Row label={T.rate} value={`${money(load.rate)} ${load.rate_type}`} />
          <Row label={T.negotiable} value={load.negotiable ? T.yes : T.no} />
          <Row label={T.notes} value={load.notes} />
          <Row label={T.posted} value={prettyDate(load.created_at?.slice(0, 10))} />

          <Tracking booking={load.booking} />
          {removeError ? <AppText variant="caption" color={errorColor} style={[BaseStyle.textAlign, { marginTop: spacings.large }]}>{removeError}</AppText> : null}
          <View style={[BaseStyle.flex, BaseStyle.justifyContentEnd, { paddingTop: spacings.ExtraLarge2x }]}>
            {load.status === "open" ? (
              <Pressable onPress={() => setAskRemove(true)} disabled={busy} style={[BaseStyle.flexDirectionRow, BaseStyle.alignJustifyCenter, BaseStyle.borderRadius10, { height: 44, backgroundColor: errorSoftColor, opacity: busy ? 0.6 : 1 }]}>
                {busy ? <ActivityIndicator color={errorColor} /> : <AppText variant="subheading" color={errorColor}>{T.remove}</AppText>}
              </Pressable>
            ) : <AppText variant="caption" muted style={BaseStyle.textAlign}>{T.cantRemove}</AppText>}
          </View>
        </>
      ) : null}
      <ConfirmDialog visible={askRemove} danger title={T.removeTitle} message={T.removeMsg} confirmText={T.removeYes} cancelText={T.cancel} loading={busy} onConfirm={remove} onCancel={() => setAskRemove(false)} />
    </ScreenWrapper>
  );
};

export default LoadDetail;
