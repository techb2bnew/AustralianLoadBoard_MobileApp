import React, { useCallback, useState } from "react";
import useLive from "../../hooks/useLive";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AppText, EmptyLoads, HeaderBand, JobCard, LoadCard } from "../../components/common";
import { OVERLAP } from "../../components/common/HeaderBand";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { getMarketLoads } from "../../services/loads";
import { getFullProfile } from "../../services/profile";
import { getDrivers, getMyJobs, getMyOpenOffers } from "../../services/offers";
import { money } from "../../services/loads";
import { primaryColor, whiteColor, whiteOpacity7, errorColor, warningColor, borderColor, backgroundColor } from "../../constants/Color";

const T = TEXT.carrier;

const Stat = ({ label, value }) => (
  <View style={[BaseStyle.flex, BaseStyle.alignItemsCenter, { backgroundColor: whiteColor, borderRadius: spacings.large, paddingVertical: spacings.large, marginHorizontal: spacings.xsmall, shadowColor: "#0F172A", shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }]}>
    <AppText variant="title" color={primaryColor}>{value}</AppText>
    <AppText variant="caption" muted style={{ marginTop: spacings.xxsmall }}>{label}</AppText>
  </View>
);

const CarrierHome = ({ navigation, route }) => {
  const name = route.params?.name || "";
  const [jobs, setJobs] = useState(null);
  const [drivers, setDrivers] = useState(null);
  const [board, setBoard] = useState(null);
  const [offers, setOffers] = useState(null);
  const [myTrucks, setMyTrucks] = useState([]);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [a, b, c, d, me] = await Promise.all([getMyJobs(), getDrivers(), getMarketLoads(), getMyOpenOffers(), getFullProfile()]);
    if (a.error || b.error || c.error || d.error) setError(a.error || b.error || c.error || d.error);
    else { setError(""); setJobs(a.jobs); setDrivers(b.drivers); setBoard(c.loads); setOffers(d.offers); setMyTrucks(me.company?.truck_types || []); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLive(["bookings", "loads", "profiles", "offers"], load);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const active = (jobs || []).filter((j) => j.step < 5);
  // Newest open loads first; loads that suit my truck types go to the top.
  const fits = (l) => !l.truck_type || myTrucks.includes(l.truck_type);
  const fresh = [...(board || []).filter(fits), ...(board || []).filter((l) => !fits(l))].slice(0, 3);

  return (
    <View style={[BaseStyle.flex, { backgroundColor }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacings.ExtraLarge2x }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} />}>
        <HeaderBand bell>
          <AppText variant="title" color={whiteColor}>{TEXT.sender.hello}{name ? `, ${name.split(" ")[0]}` : ""}</AppText>
          <AppText variant="body" color={whiteOpacity7} style={{ marginTop: spacings.small }}>{T.homeSub}</AppText>
        </HeaderBand>
        <View style={{ paddingHorizontal: spacings.large + 1 }}>
          <View style={[BaseStyle.flexDirectionRow, { marginHorizontal: -spacings.xsmall, marginTop: OVERLAP }]}>
            <Stat label={T.statActive} value={jobs ? active.length : "-"} />
            <Stat label={T.statDrivers} value={drivers ? drivers.length : "-"} />
            <Stat label={T.statBoard} value={board ? board.length : "-"} />
          </View>

          {offers && offers.length > 0 ? (
            <View style={{ marginTop: spacings.ExtraLarge2x }}>
              <AppText variant="heading" style={{ marginBottom: spacings.large }}>{T.offersTitle} ({offers.length})</AppText>
              {offers.map((o) => {
                const countered = o.counter_amount != null;
                return (
                  <Pressable key={o.id} onPress={() => navigation.navigate(ROUTES.LOAD_DETAIL, { id: o.loads.id, market: true, canBook: true })} style={[BaseStyle.borderRadius10, BaseStyle.borderWidth1, { backgroundColor: whiteColor, borderColor, padding: spacings.large, marginBottom: spacings.normalx }]}>
                    <AppText variant="caption" muted>{o.loads.id}</AppText>
                    <AppText variant="subheading" numberOfLines={1} style={{ marginTop: spacings.xsmall }}>{o.loads.from_place} → {o.loads.to_place}</AppText>
                    <AppText variant="body" muted style={{ marginTop: spacings.xsmall }}>{T.offerYours(money(o.amount))}</AppText>
                    <AppText variant="label" color={countered ? warningColor : primaryColor} style={{ marginTop: spacings.xsmall }}>{countered ? T.offerCounter(money(o.counter_amount)) : T.offerWaiting}</AppText>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {fresh.length > 0 ? (
            <View style={{ marginTop: spacings.ExtraLarge2x }}>
              <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.justifyContentSpaceBetween, { marginBottom: spacings.large }]}>
                <AppText variant="heading">{T.newLoads}</AppText>
                <AppText variant="label" color={primaryColor} onPress={() => navigation.navigate("FindLoads")}>{T.seeAll}</AppText>
              </View>
              {fresh.map((l) => <LoadCard key={l.id} load={l} pill={T.pendingPill} onPress={() => navigation.navigate(ROUTES.LOAD_DETAIL, { id: l.id, market: true, canBook: true })} />)}
            </View>
          ) : null}

          <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.justifyContentSpaceBetween, { marginTop: spacings.ExtraLarge2x, marginBottom: spacings.large }]}>
            <AppText variant="heading">{T.activeJobs}</AppText>
            <AppText variant="label" color={primaryColor} onPress={() => navigation.navigate("MyJobs")}>{T.seeAll}</AppText>
          </View>
          {!jobs && !error ? <ActivityIndicator color={primaryColor} /> : null}
          {error ? <AppText variant="body" color={errorColor}>{error}</AppText> : null}
          {jobs && active.length === 0 ? <EmptyLoads title={T.emptyActive.title} subtitle={T.emptyActive.sub} /> : null}
          {active.slice(0, 5).map((j) => <JobCard key={j.id} job={j} onPress={() => navigation.navigate(ROUTES.LOAD_DETAIL, { id: j.load.id, job: true })} />)}
        </View>
      </ScrollView>
    </View>
  );
};

export default CarrierHome;
