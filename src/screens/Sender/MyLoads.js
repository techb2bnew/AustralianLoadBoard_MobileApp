import React, { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AppText, EmptyLoads, HeaderBand, LoadCard } from "../../components/common";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { getMyLoads } from "../../services/loads";
import { primaryColor, whiteColor, whiteOpacity2, errorColor, backgroundColor } from "../../constants/Color";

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
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  // "closed" also covers loads the sender removed
  const shown = (loads || []).filter((l) => filter === "all" || (filter === "closed" ? l.status === "closed" || l.status === "removed" : l.status === filter));
  const count = (k) => (loads || []).filter((l) => k === "all" || (k === "closed" ? l.status === "closed" || l.status === "removed" : l.status === k)).length;

  return (
    <View style={[BaseStyle.flex, { backgroundColor }]}>
      <HeaderBand>
        <AppText variant="title" color={whiteColor}>{T.loadsTitle}</AppText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacings.large, flexGrow: 0 }}>
          {KEYS.map((k) => {
            const on = filter === k;
            return (
              <Pressable key={k} onPress={() => setFilter(k)} style={{ backgroundColor: on ? whiteColor : whiteOpacity2, borderRadius: spacings.ExtraLarge, paddingHorizontal: spacings.large, paddingVertical: spacings.normal, marginRight: spacings.normal }}>
                <AppText variant="label" color={on ? primaryColor : whiteColor}>{T.filters[k]} {loads ? count(k) : ""}</AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      </HeaderBand>
      <ScrollView
        contentContainerStyle={{ padding: spacings.ExtraLarge, paddingBottom: spacings.ExtraLarge2x, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} />}
      >
        {!loads && !error ? <ActivityIndicator color={primaryColor} style={{ marginTop: spacings.ExtraLarge2x }} /> : null}
        {error ? <AppText variant="body" color={errorColor}>{error}</AppText> : null}
        {loads && shown.length === 0 ? (() => {
          const info = loads.length === 0 || filter === "all" ? { title: T.empty.title, sub: T.empty.sub } : T.empty.filter[filter];
          return <EmptyLoads title={info.title} subtitle={info.sub} buttonText={T.empty.cta} onPress={() => navigation.navigate("PostLoad")} />;
        })() : null}
        {shown.map((l) => <LoadCard key={l.id} load={l} onPress={() => navigation.navigate(ROUTES.LOAD_DETAIL, { id: l.id })} />)}
      </ScrollView>
    </View>
  );
};

export default MyLoads;
