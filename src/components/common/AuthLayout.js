import React from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StatusBar, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import Logo from "./Logo";
import { KeyboardScrollContext, useKeyboardScroll } from "./KeyboardScroll";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { primaryColor, whiteColor, whiteOpacity1, whiteOpacity7, whiteOpacity2, backgroundColor } from "../../constants/Color";

// Teal curved header + scrolling form body for Login / Signup
const AuthLayout = ({ title, subtitle, onBack, showLogo, children }) => {
  const insets = useSafeAreaInsets();
  const { scrollRef, scrollIntoView } = useKeyboardScroll();
  return (
    <View style={[BaseStyle.flex, { backgroundColor }]}>
      <StatusBar barStyle="light-content" backgroundColor={primaryColor} />
      <KeyboardAvoidingView style={BaseStyle.flex} behavior="padding">
        <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bounces={false} contentContainerStyle={local.grow}>
          <View
            style={[
              BaseStyle.overflowHidden,
              { backgroundColor: primaryColor, paddingTop: insets.top + spacings.large, paddingBottom: spacings.ExtraLarge2x, paddingHorizontal: spacings.ExtraLarge, borderBottomLeftRadius: spacings.ExtraLarge3x, borderBottomRightRadius: spacings.ExtraLarge3x },
            ]}
          >
            <View style={[BaseStyle.positionAbsolute, { width: wp(60), height: wp(60), borderRadius: wp(30), backgroundColor: whiteOpacity1, top: -wp(22), right: -wp(18) }]} />
            <View style={[BaseStyle.positionAbsolute, { width: wp(36), height: wp(36), borderRadius: wp(18), backgroundColor: whiteOpacity1, bottom: -wp(14), left: -wp(10) }]} />
            {onBack ? (
              <Pressable
                onPress={onBack} hitSlop={10}
                style={[BaseStyle.alignJustifyCenter, { width: wp(10), height: wp(10), borderRadius: wp(5), backgroundColor: whiteOpacity2, marginBottom: spacings.large }]}
              >
                <AppIcon name="arrow-back" size={22} color={whiteColor} />
              </Pressable>
            ) : null}
            {showLogo ? <View style={{ marginBottom: spacings.ExtraLarge }}><Logo size={15} light /></View> : null}
            <AppText variant="title" color={whiteColor}>{title}</AppText>
            <AppText variant="body" color={whiteOpacity7} style={{ marginTop: spacings.small }}>{subtitle}</AppText>
          </View>
          <View style={[BaseStyle.flex, { padding: spacings.ExtraLarge, paddingBottom: insets.bottom + spacings.ExtraLarge }]}><KeyboardScrollContext.Provider value={scrollIntoView}>{children}</KeyboardScrollContext.Provider></View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const local = StyleSheet.create({ grow: { flexGrow: 1 } });

export default AuthLayout;
