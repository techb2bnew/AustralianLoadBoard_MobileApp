import React, { useCallback, useState } from "react";
import useLive from "../../hooks/useLive";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AppIcon, AppText, EmptyLoads, HeaderBand, LoadCard } from "../../components/common";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { getMyLoads } from "../../services/loads";
import { widthPercentageToDP as wp } from "../../utils";
import { primaryColor, whiteColor, whiteOpacity2, whiteOpacity7, mediumGrayColor, errorColor, backgroundColor } from "../../constants/Color";

import { OVERLAP } from "../../components/common/HeaderBand";

const T = TEXT.sender;
const KEYS = ["all", "open", "booked", "closed"];

const MyLoads = ({ navigation }) => {
  const [loads, setLoads] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const res = await getMyLoads();
    if (res.error) setError(res.error); else { setError(""); setLoads(res.loads); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLive(["loads", "bookings", "offers"], load);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  // "closed" also covers loads the sender removed
  const shown = (loads || []).filter((l) => filter === "all" || (filter === "closed" ? l.status === "closed" || l.status === "removed" : l.status === filter));
  const count = (k) => (loads || []).filter((l) => k === "all" || (k === "closed" ? l.status === "closed" || l.status === "removed" : l.status === k)).length;

  return (
    <View style={[BaseStyle.flex, { backgroundColor }]}>
      <HeaderBand>
        <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter]}>
          <View style={BaseStyle.flex}>
            <AppText variant="title" color={whiteColor}>{T.loadsTitle}</AppText>
            <AppText variant="body" color={whiteOpacity7} style={{ marginTop: spacings.xsmall }}>{loads ? T.loadsSub(loads.length) : " "}</AppText>
          </View>
          <Pressable onPress={() => navigation.navigate(navigation.getState().routeNames.includes("PostLoad") ? "PostLoad" : "PostLoadFull")} hitSlop={8} style={[BaseStyle.alignJustifyCenter, { width: wp(12), height: wp(12), borderRadius: wp(6), backgroundColor: whiteOpacity2 }]}>
            <AppIcon name="add" size={wp(6.5)} color={whiteColor} />
          </Pressable>
        </View>
      </HeaderBand>
      <View style={{ paddingHorizontal: spacings.large + 1, marginTop: OVERLAP }}>
        <View style={[BaseStyle.flexDirectionRow, { backgroundColor: whiteColor, borderRadius: spacings.large, padding: spacings.xsmall, shadowColor: "#0F172A", shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }]}>
          {KEYS.map((k) => {
            const on = filter === k;
            return (
              <Pressable key={k} onPress={() => setFilter(k)} style={[BaseStyle.flex, BaseStyle.alignItemsCenter, { backgroundColor: on ? primaryColor : "transparent", borderRadius: spacings.large, paddingVertical: spacings.normal }]}>
                <AppText variant="label" color={on ? whiteColor : primaryColor}>{T.filters[k]}</AppText>
                <AppText variant="caption" color={on ? whiteColor : mediumGrayColor}>{loads ? count(k) : "-"}</AppText>
              </Pressable>
            );
          })}
        </View>
      </View>
      <ScrollView
        contentContainerStyle={{ padding: spacings.large + 1, paddingTop: spacings.ExtraLarge, paddingBottom: spacings.ExtraLarge2x, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} />}
      >
        {!loads && !error ? <ActivityIndicator color={primaryColor} style={{ marginTop: spacings.ExtraLarge2x }} /> : null}
        {error ? <AppText variant="body" color={errorColor}>{error}</AppText> : null}
        {loads && shown.length === 0 ? (() => {
          const info = loads.length === 0 || filter === "all" ? { title: T.empty.title, sub: T.empty.sub } : T.empty.filter[filter];
          return <EmptyLoads title={info.title} subtitle={info.sub} buttonText={T.empty.cta} onPress={() => navigation.navigate(navigation.getState().routeNames.includes("PostLoad") ? "PostLoad" : "PostLoadFull")} />;
        })() : null}
        {shown.map((l) => <LoadCard key={l.id} load={l} onPress={() => navigation.navigate(ROUTES.LOAD_DETAIL, { id: l.id })} />)}
      </ScrollView>
    </View>
  );
};

export default MyLoads;
