import React, { useState } from "react";
import { View } from "react-native";
import { AppButton, AppText, DocRows, ScreenWrapper } from "../../components/common";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";

const T = TEXT.docs;

const Documents = ({ navigation, route }) => {
  const fromProfile = route.params?.fromProfile;
  const fromPending = route.params?.fromPending || fromProfile;
  const [data, setData] = useState(null);

  const next = () => navigation.reset({ index: 0, routes: [{ name: ROUTES.PENDING, params: { status: "pending", name: data.profile.full_name } }] });

  return (
    <ScreenWrapper scroll>
      <View style={{ marginTop: spacings.large }}>
        <AppText variant="title">{T.title}</AppText>
        <AppText variant="body" muted style={{ marginTop: spacings.normal, marginBottom: spacings.ExtraLarge }}>{T.subtitle}</AppText>
      </View>

      <DocRows allowUpdate={!!fromProfile} onData={setData} />

      <View style={[BaseStyle.flex, BaseStyle.justifyContentEnd, { paddingTop: spacings.ExtraLarge }]}>
        {data && data.total > 0 ? <AppText variant="caption" muted style={[BaseStyle.textAlign, { marginBottom: spacings.normal }]}>{data.allDone || fromProfile ? "" : T.waitAll} {T.progress(data.done, data.total)}</AppText> : null}
        {fromProfile ? null : <AppButton title={T.next} onPress={next} disabled={!data || !data.allDone} />}
        {fromPending ? <AppButton title={T.back} variant="ghost" onPress={() => navigation.goBack()} style={{ marginTop: spacings.normal }} /> : null}
      </View>
    </ScreenWrapper>
  );
};

export default Documents;
