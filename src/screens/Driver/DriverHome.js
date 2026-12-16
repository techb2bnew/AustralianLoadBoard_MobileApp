import React, { useCallback, useState } from "react";
import useLive from "../../hooks/useLive";
import { RefreshControl, ScrollView, View, Pressable } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AppText, EmptyLoads, HeaderBand, JobCard } from "../../components/common";
import { OVERLAP } from "../../components/common/HeaderBand";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { getDriverJobs } from "../../services/offers";
import { primaryColor, whiteColor, whiteOpacity7, errorColor, backgroundColor } from "../../constants/Color";

const T = TEXT.driver;

const Stat = ({ label, value }) => (
  <View style={[BaseStyle.flex, BaseStyle.alignItemsCenter, { backgroundColor: whiteColor, borderRadius: spacings.large, paddingVertical: spacings.large, marginHorizontal: spacings.xsmall, shadowColor: "#0F172A", shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }]}>
    <AppText variant="title" color={primaryColor}>{value}</AppText>
    <AppText variant="caption" muted style={{ marginTop: spacings.xxsmall }}>{label}</AppText>
  </View>
);

const DriverHome = ({ navigation, route }) => {
  const name = route.params?.name || "";
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const res = await getDriverJobs();
    if (res.error) setError(res.error); else { setError(""); setJobs(res.jobs); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLive(["bookings", "loads"], load);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const active = (jobs || []).filter((j) => j.step < 5);
  const done = (jobs || []).filter((j) => j.step >= 5);
  const open = (j) => navigation.navigate(ROUTES.LOAD_DETAIL, { id: j.load.id, job: true, driver: true });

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
            <Stat label={T.statDone} value={jobs ? done.length : "-"} />
          </View>
          {error ? <AppText variant="body" color={errorColor} style={{ marginTop: spacings.large }}>{error}</AppText> : null}

          {jobs && active.length > 0 ? (
            <>
              <AppText variant="heading" style={{ marginTop: spacings.ExtraLarge2x, marginBottom: spacings.large }}>{T.nextJob}</AppText>
              <JobCard job={active[active.length - 1]} driver onPress={() => open(active[active.length - 1])} />
              {active.length > 1 ? (
                <>
                  <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.justifyContentSpaceBetween, { marginTop: spacings.large, marginBottom: spacings.large }]}>
                    <AppText variant="heading">{T.activeJobs} ({active.length - 1})</AppText>
                    <Pressable onPress={() => navigation.navigate("MyJobs")}><AppText variant="label" color={primaryColor}>{T.seeAll}</AppText></Pressable>
                  </View>
                  {active.slice(0, -1).reverse().map((j) => <JobCard key={j.id} job={j} driver onPress={() => open(j)} />)}
                </>
              ) : null}
            </>
          ) : null}
          {jobs && active.length === 0 ? (
            <View style={{ marginTop: spacings.ExtraLarge2x }}><EmptyLoads title={T.noJobsHome.title} subtitle={T.noJobsHome.sub} /></View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
};

export default DriverHome;
