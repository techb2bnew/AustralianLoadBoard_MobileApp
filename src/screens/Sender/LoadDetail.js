import React, { useCallback, useState } from "react";
import useLive from "../../hooks/useLive";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AppButton, AppIcon, AppText, ConfirmDialog, ContactCard, HeaderBand, ReportCard, StatusPill } from "../../components/common";
import { JOB_STEPS, ROUTES, TEXT, TRUCK_TYPES } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { getLoad, money, prettyDate, removeLoad } from "../../services/loads";
import {
  primaryColor, primarySoftColor, whiteColor, whiteOpacity2, whiteOpacity7, borderColor, errorColor, errorSoftColor, successColor, successSoftColor, lightGrayColor, mediumGrayColor, backgroundColor,
} from "../../constants/Color";

import { OVERLAP } from "../../components/common/HeaderBand";
import CarrierActions from "../../components/offers/CarrierActions";
import SenderOffers from "../../components/offers/SenderOffers";
import DriverAssign from "../../components/offers/DriverAssign";
import PassToCarriers from "../../components/offers/PassToCarriers";
import JobStatus from "../../components/offers/JobStatus";
import ProofCard from "../../components/offers/ProofCard";
import { supabase } from "../../supabase/client";

const T = TEXT.sender.detail;
const CARD = { backgroundColor: whiteColor, borderRadius: spacings.large, padding: spacings.large, shadowColor: "#0F172A", shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 };

// One fact in the details card: icon tile, label, value
const Info = ({ icon, label, value, last }) => (value ? (
  <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { paddingVertical: spacings.large, borderBottomWidth: last ? 0 : 1, borderColor }]}>
    <View style={[BaseStyle.alignJustifyCenter, { width: wp(10), height: wp(10), borderRadius: wp(3), backgroundColor: primarySoftColor }]}>
      <AppIcon name={icon} size={wp(5)} color={primaryColor} />
    </View>
    <View style={[BaseStyle.flex, { marginLeft: spacings.large }]}>
      <AppText variant="caption" muted>{label}</AppText>
      <AppText variant="subheading" style={{ marginTop: spacings.xxsmall }}>{value}</AppText>
    </View>
  </View>
) : null);

// Pickup and delivery joined by a dotted line
const RouteCard = ({ load }) => (
  <View style={CARD}>
    <View style={BaseStyle.flexDirectionRow}>
      <View style={BaseStyle.alignItemsCenter}>
        <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 4, borderColor: primaryColor, backgroundColor: whiteColor }} />
        <View style={{ width: 2, flex: 1, backgroundColor: primarySoftColor, marginVertical: 4 }} />
        <AppIcon name="location" size={20} color={errorColor} />
      </View>
      <View style={[BaseStyle.flex, { marginLeft: spacings.large }]}>
        <AppText variant="caption" muted>{T.pickup}</AppText>
        <AppText variant="subheading">{load.from_place}</AppText>
        <AppText variant="caption" color={primaryColor} style={{ marginTop: spacings.xxsmall }}>{prettyDate(load.pickup_date)}</AppText>
        <View style={{ height: spacings.ExtraLarge }} />
        <AppText variant="caption" muted>{T.delivery}</AppText>
        <AppText variant="subheading">{load.to_place}</AppText>
        <AppText variant="caption" color={primaryColor} style={{ marginTop: spacings.xxsmall }}>{load.delivery_date ? prettyDate(load.delivery_date) : T.noDelivery}</AppText>
      </View>
    </View>
  </View>
);

const stamp = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${prettyDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`)} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

// Vertical timeline of the job: Booked -> ... -> ePOD submitted
const Tracking = ({ booking }) => (
  <View style={{ marginTop: spacings.ExtraLarge }}>
    <AppText variant="heading" style={{ marginBottom: spacings.large }}>{T.tracking}</AppText>
    {booking ? (
      <View style={CARD}>
        <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { paddingBottom: spacings.large, borderBottomWidth: 1, borderColor }]}>
          <View style={[BaseStyle.alignJustifyCenter, { width: wp(11), height: wp(11), borderRadius: wp(3), backgroundColor: primarySoftColor }]}>
            <AppIcon family="mci" name="truck-outline" size={wp(5.6)} color={primaryColor} />
          </View>
          <View style={[BaseStyle.flex, { marginLeft: spacings.large }]}>
            <AppText variant="subheading" numberOfLines={1}>{booking.carrier || T.carrier}</AppText>
            <AppText variant="caption" muted>{T.booking} {booking.id}{booking.agreed_rate != null ? ` · ${T.agreed} ${money(booking.agreed_rate)}` : ""}{booking.driverName ? ` · ${booking.driverName}` : ""}</AppText>
          </View>
        </View>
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
  const { id, market, canBook, job, broker, driver, showReport } = route.params;
  const [load, setLoad] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [askRemove, setAskRemove] = useState(false);
  const [removeError, setRemoveError] = useState("");

  const [child, setChild] = useState(null);

  const fetchLoad = useCallback(async () => {
    const res = await getLoad(id);
    if (res.error) { setLoad(null); setError(T.loadFailed); return; }
    setError(""); setLoad(res.load);
    if (broker) {
      const { data } = await supabase.from("loads").select("id, status, rate").eq("parent_load_id", id).maybeSingle();
      if (data && data.status === "booked") {
        // who took the carrier load, at what rate, and how far along it is (only the broker can read these)
        const [{ data: bk }, { data: ev }] = await Promise.all([
          supabase.from("bookings").select("step, agreed_rate").eq("load_id", data.id).maybeSingle(),
          supabase.from("load_events").select("data").eq("load_id", data.id).eq("kind", "booked").limit(1).maybeSingle(),
        ]);
        setChild({ ...data, step: bk?.step, agreed_rate: bk?.agreed_rate, company: ev?.data?.company });
      } else setChild(data || null);
    }
  }, [id, broker]);
  useFocusEffect(useCallback(() => { fetchLoad(); }, [fetchLoad]));
  useLive(["loads", "bookings", "offers"], fetchLoad);

  const remove = async () => {
    setBusy(true);
    const res = await removeLoad(id);
    setBusy(false);
    setAskRemove(false);
    if (res.error) { setRemoveError(res.error); return; }
    navigation.goBack();
  };

  const size = load ? [load.weight_kg && `${load.weight_kg.toLocaleString("en-AU")} kg`, load.pallets && `${load.pallets} pallets`, load.litres && `${load.litres.toLocaleString("en-AU")} L`].filter(Boolean).join(" · ") : "";
  const truck = load?.truck_type ? TRUCK_TYPES.find((t) => t.key === load.truck_type)?.label || load.truck_type : T.anyTruck;

  return (
    <View style={[BaseStyle.flex, { backgroundColor }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacings.ExtraLarge2x }}>
        <HeaderBand>
          <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter]}>
            <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={[BaseStyle.alignJustifyCenter, { width: wp(10), height: wp(10), borderRadius: wp(5), backgroundColor: whiteOpacity2 }]}>
              <AppIcon name="arrow-back" size={22} color={whiteColor} />
            </Pressable>
            <AppText variant="heading" color={whiteColor} style={[BaseStyle.flex, { marginLeft: spacings.large }]}>{T.title}</AppText>
            {load ? <StatusPill status={load.status} step={load.booking?.step} /> : null}
          </View>
          {load ? (
            <View style={{ marginTop: spacings.large }}>
              <AppText variant="caption" color={whiteOpacity7}>{load.id}{load.category ? ` · ${load.category}` : ""}</AppText>
              {driver ? null : <AppText variant="title" color={whiteColor} style={{ marginTop: spacings.xsmall }}>{money(load.rate)} <AppText variant="body" color={whiteOpacity7}>{load.rate_type}{load.negotiable ? ` · ${T.negotiableTag}` : ""}</AppText></AppText>}
            </View>
          ) : null}
        </HeaderBand>

        <View style={{ paddingHorizontal: spacings.large + 1, marginTop: OVERLAP }}>
          {!load && !error ? <ActivityIndicator color={primaryColor} style={{ marginTop: spacings.ExtraLarge2x }} /> : null}
          {error ? (
            <View style={[CARD, BaseStyle.alignItemsCenter]}>
              <AppText variant="body" color={errorColor} style={[BaseStyle.textAlign, { marginBottom: spacings.large }]}>{error}</AppText>
              <AppButton title={T.retry} variant="outline" onPress={fetchLoad} />
            </View>
          ) : null}

          {load ? (
            <>
              <RouteCard load={load} />

              <View style={[CARD, { marginTop: spacings.ExtraLarge, paddingVertical: 0 }]}>
                <Info icon="pricetag-outline" label={T.category} value={load.category} />
                <Info icon="bus-outline" label={T.truck} value={truck} />
                <Info icon="cube-outline" label={T.size} value={size} />
                <Info icon="document-text-outline" label={T.notes} value={load.notes} />
                <Info icon="time-outline" label={T.posted} value={prettyDate(load.created_at?.slice(0, 10))} last />
              </View>

              {showReport ? <ReportCard loadId={load.id} /> : null}

              {market && canBook && load.status === "open" ? <CarrierActions broker={broker} load={load} onBooked={() => navigation.goBack()} /> : null}
              {!market && !job && load.status === "open" ? <SenderOffers loadId={load.id} onChanged={fetchLoad} /> : null}
              {job && load.booking && !broker && !driver ? <DriverAssign booking={load.booking} onChanged={fetchLoad} /> : null}
              {job && load.booking && !broker ? <JobStatus booking={load.booking} onChanged={fetchLoad} /> : null}
              {job && load.booking && broker ? <PassToCarriers booking={load.booking} child={child} onChanged={fetchLoad} onOpenChild={(cid) => navigation.push(ROUTES.LOAD_DETAIL, { id: cid })} /> : null}
              {!market && load.booking && load.booking.step >= 5 ? <ProofCard bookingId={load.booking.id} /> : null}
              {!market && load.booking ? <ContactCard loadId={load.id} /> : null}
              {market ? null : <Tracking booking={driver && load.booking ? { ...load.booking, agreed_rate: null } : load.booking} />}

              <View style={[BaseStyle.flexDirectionRow, { marginTop: spacings.ExtraLarge }]}>
                {driver ? null : <Pressable onPress={() => navigation.navigate(ROUTES.LOAD_HISTORY, { loadId: load.id })} style={[BaseStyle.flex, BaseStyle.flexDirectionRow, BaseStyle.alignJustifyCenter, { height: wp(13), borderRadius: spacings.large, borderWidth: 1.5, borderColor: primaryColor, backgroundColor: whiteColor }]}>
                  <AppIcon name="time-outline" size={wp(5)} color={primaryColor} style={{ marginRight: spacings.small }} />
                  <AppText variant="subheading" color={primaryColor}>{TEXT.history.button}</AppText>
                </Pressable>}
                {!market && load.booking ? (
                  <Pressable onPress={() => navigation.navigate(ROUTES.REPORT, { loadId: load.id })} style={[BaseStyle.flex, BaseStyle.flexDirectionRow, BaseStyle.alignJustifyCenter, { height: wp(13), borderRadius: spacings.large, borderWidth: 1.5, borderColor: errorColor, backgroundColor: whiteColor, marginLeft: driver ? 0 : spacings.normal }]}>
                    <AppIcon name="flag-outline" size={wp(5)} color={errorColor} style={{ marginRight: spacings.small }} />
                    <AppText variant="subheading" color={errorColor}>{T.report}</AppText>
                  </Pressable>
                ) : null}
              </View>
              {removeError ? <AppText variant="caption" color={errorColor} style={[BaseStyle.textAlign, { marginTop: spacings.large }]}>{removeError}</AppText> : null}
              {!market && load.status === "open" ? (
                <Pressable onPress={() => setAskRemove(true)} disabled={busy} style={[BaseStyle.flexDirectionRow, BaseStyle.alignJustifyCenter, { height: wp(14), borderRadius: wp(7), backgroundColor: errorSoftColor, marginTop: spacings.ExtraLarge2x }]}>
                  <AppIcon name="trash-outline" size={wp(5.5)} color={errorColor} style={{ marginRight: spacings.normal }} />
                  <AppText variant="subheading" color={errorColor}>{T.remove}</AppText>
                </Pressable>
              ) : null}
            </>
          ) : null}
        </View>
      </ScrollView>
      <ConfirmDialog visible={askRemove} danger title={T.removeTitle} message={T.removeMsg} confirmText={T.removeYes} cancelText={T.cancel} loading={busy} onConfirm={remove} onCancel={() => setAskRemove(false)} />
    </View>
  );
};

export default LoadDetail;
