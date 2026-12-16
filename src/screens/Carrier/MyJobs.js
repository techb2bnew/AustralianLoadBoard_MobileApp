import React, { useCallback, useState } from "react";
import useLive from "../../hooks/useLive";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AppIcon, AppText, EmptyLoads, HeaderBand, JobCard } from "../../components/common";
import { OVERLAP } from "../../components/common/HeaderBand";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { getDriverJobs, getMyJobs } from "../../services/offers";
import { primaryColor, whiteColor, whiteOpacity2, whiteOpacity7, mediumGrayColor, errorColor, backgroundColor } from "../../constants/Color";

const T = TEXT.carrier;
const KEYS = ["all", "active", "done"];

const MyJobs = ({ navigation, route }) => {
  const broker = !!route.params?.broker;
  const driver = !!route.params?.driver;
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const res = driver ? await getDriverJobs() : await getMyJobs();
    if (res.error) setError(res.error); else { setError(""); setJobs(res.jobs); }
  }, [driver]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLive(["bookings", "loads"], load);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const inFilter = (j, k) => (k === "all" ? true : k === "done" ? j.step >= 5 : j.step < 5);
  const shown = (jobs || []).filter((j) => inFilter(j, filter));
  const count = (k) => (jobs || []).filter((j) => inFilter(j, k)).length;

  return (
    <View style={[BaseStyle.flex, { backgroundColor }]}>
      <HeaderBand>
        <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter]}>
          <View style={BaseStyle.flex}>
            <AppText variant="title" color={whiteColor}>{broker ? TEXT.broker.jobsTitle : driver ? TEXT.driver.jobsTitle : T.jobsTitle}</AppText>
            <AppText variant="body" color={whiteOpacity7} style={{ marginTop: spacings.xsmall }}>{jobs ? (broker ? TEXT.broker.jobsSub : driver ? TEXT.driver.jobsSub : T.jobsSub)(jobs.length) : " "}</AppText>
          </View>
          <View style={[BaseStyle.alignJustifyCenter, { width: wp(12), height: wp(12), borderRadius: wp(6), backgroundColor: whiteOpacity2 }]}>
            <AppIcon name="briefcase-outline" size={wp(6)} color={whiteColor} />
          </View>
        </View>
      </HeaderBand>
      <View style={{ paddingHorizontal: spacings.large + 1, marginTop: OVERLAP }}>
        <View style={[BaseStyle.flexDirectionRow, { backgroundColor: whiteColor, borderRadius: spacings.large, padding: spacings.xsmall, shadowColor: "#0F172A", shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }]}>
          {KEYS.map((k) => {
            const on = filter === k;
            return (
              <Pressable key={k} onPress={() => setFilter(k)} style={[BaseStyle.flex, BaseStyle.alignItemsCenter, { backgroundColor: on ? primaryColor : "transparent", borderRadius: spacings.large, paddingVertical: spacings.normal }]}>
                <AppText variant="label" color={on ? whiteColor : primaryColor}>{T.filters[k]}</AppText>
                <AppText variant="caption" color={on ? whiteColor : mediumGrayColor}>{jobs ? count(k) : "-"}</AppText>
              </Pressable>
            );
          })}
        </View>
      </View>
      <ScrollView
        contentContainerStyle={{ padding: spacings.large + 1, paddingTop: spacings.ExtraLarge, paddingBottom: spacings.ExtraLarge2x, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} />}
      >
        {!jobs && !error ? <ActivityIndicator color={primaryColor} style={{ marginTop: spacings.ExtraLarge2x }} /> : null}
        {error ? <AppText variant="body" color={errorColor}>{error}</AppText> : null}
        {jobs && shown.length === 0 ? <EmptyLoads title={(filter === "done" ? (driver ? TEXT.driver : T).emptyDone : (driver ? TEXT.driver : T).emptyActive).title} subtitle={(filter === "done" ? (driver ? TEXT.driver : T).emptyDone : (driver ? TEXT.driver : T).emptyActive).sub} /> : null}
        {shown.map((j) => <JobCard key={j.id} job={j} broker={broker} driver={driver} onPress={() => navigation.navigate(ROUTES.LOAD_DETAIL, { id: j.load.id, job: true, broker, driver })} />)}
      </ScrollView>
    </View>
  );
};

export default MyJobs;
