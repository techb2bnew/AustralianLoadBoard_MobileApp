import React, { useCallback, useEffect, useState } from "react";
import useLive from "../../hooks/useLive";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, TextInput, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AppIcon, AppText, EmptyLoads, HeaderBand, LoadCard } from "../../components/common";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings, style as fonts } from "../../constants/Fonts";
import { getMarketLoads } from "../../services/loads";
import { heightPercentageToDP as hp } from "../../utils";
import { primaryColor, primarySoftColor, whiteColor, whiteOpacity7, mediumGrayColor, inkColor, errorColor, backgroundColor } from "../../constants/Color";

import { OVERLAP } from "../../components/common/HeaderBand";

const T = TEXT.broker;

// The board: every open load posted by other people, with a search
const FindLoads = ({ navigation, route }) => {
  const canBook = !!route.params?.canBook;
  const broker = !!route.params?.broker;
  const [loads, setLoads] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [applied, setApplied] = useState("");

  const fetch = useCallback(async (query) => {
    const res = await getMarketLoads({ q: query });
    if (res.error) setError(res.error); else { setError(""); setLoads(res.loads); }
  }, []);
  useFocusEffect(useCallback(() => { fetch(applied); }, [fetch, applied]));
  useLive(["loads"], () => fetch(applied));
  // search after a short pause in typing, not on every key
  useEffect(() => { const t = setTimeout(() => setApplied(q), 400); return () => clearTimeout(t); }, [q]);
  const onRefresh = async () => { setRefreshing(true); await fetch(applied); setRefreshing(false); };

  return (
    <View style={[BaseStyle.flex, { backgroundColor }]}>
      <HeaderBand>
        <AppText variant="title" color={whiteColor}>{T.findTitle}</AppText>
        <AppText variant="body" color={whiteOpacity7} style={{ marginTop: spacings.xsmall }}>{loads ? T.findSub(loads.length) : " "}</AppText>
      </HeaderBand>
      <View style={{ paddingHorizontal: spacings.large + 1, marginTop: OVERLAP }}>
        <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { backgroundColor: whiteColor, borderRadius: spacings.large, height: hp(5.6), paddingHorizontal: spacings.large, shadowColor: "#0F172A", shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }]}>
          <AppIcon name="search" size={22} color={primaryColor} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={T.searchPlaceholder}
            placeholderTextColor={mediumGrayColor}
            returnKeyType="search"
            style={[BaseStyle.flex, fonts.fontSizeNormal1x, { color: inkColor, paddingVertical: 0, marginLeft: spacings.normal }]}
          />
          {q ? (
            <Pressable onPress={() => setQ("")} hitSlop={10} style={[BaseStyle.alignJustifyCenter, { width: 28, height: 28, borderRadius: 14, backgroundColor: primarySoftColor }]}>
              <AppIcon name="close" size={16} color={primaryColor} />
            </Pressable>
          ) : null}
        </View>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: spacings.large + 1, paddingTop: spacings.ExtraLarge, paddingBottom: spacings.ExtraLarge2x, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} />}
      >
        {!loads && !error ? <ActivityIndicator color={primaryColor} style={{ marginTop: spacings.ExtraLarge2x }} /> : null}
        {error ? <AppText variant="body" color={errorColor}>{error}</AppText> : null}
        {loads && loads.length === 0 ? <EmptyLoads title={applied ? T.empty.title : T.emptyBoard.title} subtitle={applied ? T.empty.sub : T.emptyBoard.sub} /> : null}
        {(loads || []).map((l) => <LoadCard key={l.id} load={l} onPress={() => navigation.navigate(ROUTES.LOAD_DETAIL, { id: l.id, market: true, canBook, broker })} />)}
      </ScrollView>
    </View>
  );
};

export default FindLoads;
