import React from "react";
import { View } from "react-native";
import { AppButton, AppIcon, AppText, ScreenWrapper } from "../../components/common";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from "../../utils";
import {
  primaryColor, primarySoftColor, whiteColor, borderColor, successColor, successSoftColor, warningColor, warningSoftColor, lightGrayColor, mediumGrayColor,
} from "../../constants/Color";

const T = TEXT.pending;

// done: green tick | todo: amber (needs action) | wait: grey
const STATE = {
  done: { bg: successColor, icon: "checkmark", color: whiteColor },
  todo: { bg: warningSoftColor, icon: "cloud-upload-outline", color: warningColor },
  wait: { bg: borderColor, icon: "ellipsis-horizontal", color: mediumGrayColor },
};

const Step = ({ step, last }) => {
  const s = STATE[step.state];
  return (
    <View style={BaseStyle.flexDirectionRow}>
      <View style={BaseStyle.alignItemsCenter}>
        <View style={[BaseStyle.alignJustifyCenter, { width: wp(9), height: wp(9), borderRadius: wp(4.5), backgroundColor: s.bg }]}>
          <AppIcon name={s.icon} size={wp(5)} color={s.color} />
        </View>
        {last ? null : <View style={{ width: 2, flex: 1, minHeight: hp(1.8), backgroundColor: step.state === "done" ? successColor : lightGrayColor }} />}
      </View>
      <View style={[BaseStyle.flex, { marginLeft: spacings.large, paddingBottom: last ? 0 : spacings.normalx }]}>
        <AppText variant="subheading" muted={step.state === "wait"}>{step.label}</AppText>
        <AppText variant="caption" muted style={{ marginTop: spacings.xxsmall }}>{step.note}</AppText>
      </View>
    </View>
  );
};

const PendingApproval = ({ navigation }) => (
  <ScreenWrapper scroll>
    <View style={[BaseStyle.alignItemsCenter, { marginTop: hp(1) }]}>
      <View style={[BaseStyle.alignJustifyCenter, { width: wp(26), height: wp(26), borderRadius: wp(13), backgroundColor: primarySoftColor }]}>
        <View style={[BaseStyle.alignJustifyCenter, { width: wp(17), height: wp(17), borderRadius: wp(8.5), backgroundColor: primaryColor }]}>
          <AppIcon family="mci" name="shield-check-outline" size={wp(9.5)} color={whiteColor} />
        </View>
      </View>
      <AppText variant="title" style={[BaseStyle.textAlign, { marginTop: spacings.ExtraLarge }]}>{T.title}</AppText>
      <AppText variant="body" muted style={[BaseStyle.textAlign, { marginTop: spacings.normal }]}>{T.subtitle}</AppText>
    </View>

    <View style={[BaseStyle.borderRadius10, BaseStyle.borderWidth1, { backgroundColor: whiteColor, borderColor, padding: spacings.large, marginTop: spacings.ExtraLarge }]}>
      <AppText variant="label" muted style={{ marginBottom: spacings.large }}>{T.stepsTitle}</AppText>
      {T.steps.map((s, i) => <Step key={s.key} step={s} last={i === T.steps.length - 1} />)}
    </View>

    <View style={[BaseStyle.flex, BaseStyle.justifyContentEnd, { paddingTop: spacings.ExtraLarge }]}>
      <AppButton title={T.upload} icon="cloud-upload-outline" onPress={() => {}} />
      <AppButton title={T.refresh} icon="refresh" variant="outline" onPress={() => {}} style={{ marginTop: spacings.normalx }} />
      <AppButton title={T.signOut} variant="ghost" onPress={() => navigation.reset({ index: 0, routes: [{ name: ROUTES.LOGIN }] })} style={{ marginTop: spacings.normal }} />
    </View>
  </ScreenWrapper>
);

export default PendingApproval;
