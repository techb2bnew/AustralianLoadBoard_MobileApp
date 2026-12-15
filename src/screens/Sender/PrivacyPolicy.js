import React from "react";
import { Pressable, View } from "react-native";
import { AppIcon, AppText, ScreenWrapper } from "../../components/common";
import { PRIVACY } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { primaryColor, whiteColor, borderColor } from "../../constants/Color";

// Shared by all roles: the privacy policy as plain scrolling text
const PrivacyPolicy = ({ navigation }) => (
  <ScreenWrapper scroll>
    <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginBottom: spacings.large }]}>
      <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={[BaseStyle.alignJustifyCenter, local.back]}>
        <AppIcon name="arrow-back" size={22} color={primaryColor} />
      </Pressable>
      <AppText variant="heading" style={{ marginLeft: spacings.large }}>{PRIVACY.title}</AppText>
    </View>
    <AppText variant="caption" muted style={{ marginBottom: spacings.large }}>{PRIVACY.updated}</AppText>
    {PRIVACY.sections.map((sec, i) => (
      <View key={sec.h} style={{ marginBottom: spacings.large }}>
        <AppText variant="subheading" style={{ marginBottom: spacings.small }}>{i + 1}. {sec.h}</AppText>
        <AppText variant="body" muted>{sec.p}</AppText>
      </View>
    ))}
  </ScreenWrapper>
);

const local = { back: { width: 40, height: 40, borderRadius: 20, backgroundColor: whiteColor, borderWidth: 1, borderColor } };

export default PrivacyPolicy;
