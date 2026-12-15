import React, { useCallback, useState } from "react";
import useLive from "../../hooks/useLive";
import { ActivityIndicator, RefreshControl, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AppButton, AppText, EmptyLoads, HeaderBand, LoadCard } from "../../components/common";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { getMarketLoads, getMyLoads } from "../../services/loads";
import { primaryColor, whiteColor, whiteOpacity7, errorColor, backgroundColor } from "../../constants/Color";

import { OVERLAP } from "../../components/common/HeaderBand";

const T = TEXT.broker;

const Stat = ({ label, value }) => (
  <View style={[BaseStyle.flex, BaseStyle.alignItemsCenter, { backgroundColor: whiteColor, borderRadius: spacings.large, paddingVertical: spacings.large, marginHorizontal: spacings.xsmall, shadowColor: "#0F172A", shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }]}>
    <AppText variant="title" color={primaryColor}>{value}</AppText>
    <AppText variant="caption" muted style={{ marginTop: spacings.xxsmall }}>{label}</AppText>
  </View>
);

const BrokerHome = ({ navigation, route }) => {
  const name = route.params?.name || "";
  const [mine, setMine] = useState(null);
  const [board, setBoard] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [a, b] = await Promise.all([getMyLoads(), getMarketLoads()]);
    if (a.error || b.error) setError(a.error || b.error); else { setError(""); setMine(a.loads); setBoard(b.loads); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLive(["loads", "bookings"], load);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const posted = (mine || []).filter((l) => l.status === "open").length;
  const booked = (mine || []).filter((l) => l.status === "booked").length;

  return (
    <View style={[BaseStyle.flex, { backgroundColor }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacings.ExtraLarge2x }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} />}
      >
        <HeaderBand>
          <AppText variant="title" color={whiteColor}>{TEXT.sender.hello}{name ? `, ${name.split(" ")[0]}` : ""}</AppText>
          <AppText variant="body" color={whiteOpacity7} style={{ marginTop: spacings.small }}>{T.homeSub}</AppText>
        </HeaderBand>

        <View style={{ paddingHorizontal: spacings.large + 1 }}>
          <View style={[BaseStyle.flexDirectionRow, { marginHorizontal: -spacings.xsmall, marginTop: OVERLAP, marginBottom: spacings.Large1x }]}>
            <Stat label={T.statOnBoard} value={board ? board.length : "-"} />
            <Stat label={T.statPosted} value={mine ? posted : "-"} />
            <Stat label={T.statBooked} value={mine ? booked : "-"} />
          </View>
          <AppButton title={TEXT.sender.postCta} icon="add-circle-outline" onPress={() => navigation.navigate("PostLoadFull")} />
          <AppButton title={T.findCta} icon="search-outline" variant="outline" onPress={() => navigation.navigate("FindLoads")} style={{ marginTop: spacings.normal }} />

          <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.justifyContentSpaceBetween, { marginTop: spacings.ExtraLarge, marginBottom: spacings.large }]}>
            <AppText variant="heading">{T.newOnBoard}</AppText>
            <AppText variant="label" color={primaryColor} onPress={() => navigation.navigate("FindLoads")}>{T.seeAll}</AppText>
          </View>
          {!board && !error ? <ActivityIndicator color={primaryColor} /> : null}
          {error ? <AppText variant="body" color={errorColor}>{error}</AppText> : null}
          {board && board.length === 0 ? <EmptyLoads title={T.emptyBoard.title} subtitle={T.emptyBoard.sub} /> : null}
          {(board || []).slice(0, 5).map((l) => <LoadCard key={l.id} load={l} onPress={() => navigation.navigate(ROUTES.LOAD_DETAIL, { id: l.id, market: true, canBook: true, broker: true })} />)}
        </View>
      </ScrollView>
    </View>
  );
};

export default BrokerHome;
