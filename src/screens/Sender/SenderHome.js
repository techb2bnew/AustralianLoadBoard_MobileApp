import React, { useCallback, useState } from "react";
import useLive from "../../hooks/useLive";
import { ActivityIndicator, RefreshControl, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AppButton, AppText, EmptyLoads, HeaderBand, LoadCard } from "../../components/common";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { getMyLoads } from "../../services/loads";
import { primaryColor, primarySoftColor, whiteColor, whiteOpacity7, errorColor, backgroundColor } from "../../constants/Color";

import { OVERLAP } from "../../components/common/HeaderBand";

const T = TEXT.sender;

const Stat = ({ label, value }) => (
  <View style={[BaseStyle.flex, BaseStyle.alignItemsCenter, { backgroundColor: whiteColor, borderRadius: spacings.large, paddingVertical: spacings.large, marginHorizontal: spacings.xsmall, shadowColor: "#0F172A", shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }]}>
    <AppText variant="title" color={primaryColor}>{value}</AppText>
    <AppText variant="caption" muted style={{ marginTop: spacings.xxsmall }}>{label}</AppText>
  </View>
);

const SenderHome = ({ navigation, route }) => {
  const name = route.params?.name || "";
  const [loads, setLoads] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const res = await getMyLoads();
    if (res.error) setError(res.error); else { setError(""); setLoads(res.loads); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLive(["loads", "bookings"], load);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const open = (loads || []).filter((l) => l.status === "open").length;
  const booked = (loads || []).filter((l) => l.status === "booked").length;

  return (
    <View style={[BaseStyle.flex, { backgroundColor }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacings.ExtraLarge2x }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} />}
      >
        <HeaderBand bell>
          <AppText variant="title" color={whiteColor}>{T.hello}{name ? `, ${name.split(" ")[0]}` : ""}</AppText>
          <AppText variant="body" color={whiteOpacity7} style={{ marginTop: spacings.small }}>{T.homeSub}</AppText>
        </HeaderBand>

        <View style={{ paddingHorizontal: spacings.large + 1 }}>
          <View style={[BaseStyle.flexDirectionRow, { marginHorizontal: -spacings.xsmall, marginTop: OVERLAP, marginBottom: spacings.ExtraLarge }]}>
            <Stat label={T.statOpen} value={loads ? open : "-"} />
            <Stat label={T.statBooked} value={loads ? booked : "-"} />
            <Stat label={T.statTotal} value={loads ? loads.length : "-"} />
          </View>
          <AppButton title={T.postCta} icon="add-circle-outline" onPress={() => navigation.navigate("PostLoad")} />

          <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.justifyContentSpaceBetween, { marginTop: spacings.ExtraLarge2x, marginBottom: spacings.large }]}>
            <AppText variant="heading">{T.recent}</AppText>
            <AppText variant="label" color={primaryColor} onPress={() => navigation.navigate("MyLoads")}>{T.seeAll}</AppText>
          </View>
          {!loads && !error ? <ActivityIndicator color={primaryColor} /> : null}
          {error ? <AppText variant="body" color={errorColor}>{error}</AppText> : null}
          {loads && loads.length === 0 ? <EmptyLoads title={T.empty.title} subtitle={T.empty.sub} /> : null}
          {(loads || []).slice(0, 3).map((l) => <LoadCard key={l.id} load={l} onPress={() => navigation.navigate(ROUTES.LOAD_DETAIL, { id: l.id })} />)}
        </View>
      </ScrollView>
    </View>
  );
};

export default SenderHome;
