import React from "react";
import { View } from "react-native";
import { AppButton, AppIcon, AppText, ScreenWrapper } from "../../components/common";
import { ROLES, ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { primaryColor, primarySoftColor } from "../../constants/Color";
import { widthPercentageToDP as wp } from "../../utils";
import { signOut } from "../../services/auth";

const T = TEXT.home;

// Placeholder landing screen for approved accounts. The real load board screens replace this.
const Home = ({ navigation, route }) => {
  const { name, role } = route.params || {};
  const roleLabel = ROLES.find((r) => r.key === role)?.label || "";
  const logout = async () => {
    await signOut();
    navigation.reset({ index: 0, routes: [{ name: ROUTES.LOGIN }] });
  };
  return (
    <ScreenWrapper>
      <View style={[BaseStyle.flex, BaseStyle.alignJustifyCenter]}>
        <View style={[BaseStyle.alignJustifyCenter, { width: wp(24), height: wp(24), borderRadius: wp(12), backgroundColor: primarySoftColor }]}>
          <AppIcon family="mci" name="truck-check-outline" size={wp(12)} color={primaryColor} />
        </View>
        <AppText variant="title" style={[BaseStyle.textAlign, { marginTop: spacings.ExtraLarge }]}>{T.welcome}{name ? `, ${name}` : ""}</AppText>
        {roleLabel ? <AppText variant="subheading" color={primaryColor} style={{ marginTop: spacings.small }}>{roleLabel}</AppText> : null}
        <AppText variant="body" muted style={[BaseStyle.textAlign, { marginTop: spacings.normal }]}>{T.note}</AppText>
      </View>
      <AppButton title={T.signOut} variant="outline" onPress={logout} />
    </ScreenWrapper>
  );
};

export default Home;
