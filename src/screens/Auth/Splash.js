import React, { useEffect, useRef } from "react";
import { ActivityIndicator, Animated, Easing, View } from "react-native";
import { AppIcon, AppText, Logo, ScreenWrapper } from "../../components/common";
import { APP_NAME, APP_REGION, APP_TAGLINE } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { primaryColor, whiteColor, whiteOpacity1, whiteOpacity2, whiteOpacity7 } from "../../constants/Color";
import { resolveStart } from "../../services/auth";
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from "../../utils";

const SPLASH_MS = 3000;
const ROAD_W = wp(64);
const DASHES = 14;

const Circle = ({ size, style }) => (
  <View style={[BaseStyle.positionAbsolute, { width: wp(size), height: wp(size), borderRadius: wp(size) / 2, backgroundColor: whiteOpacity1 }, style]} />
);

const Splash = ({ navigation }) => {
  const logo = useRef(new Animated.Value(0)).current;
  const text = useRef(new Animated.Value(0)).current;
  const truck = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(logo, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
      Animated.timing(text, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
    const loop = Animated.loop(Animated.timing(truck, { toValue: 1, duration: 2000, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    let alive = true;
    const t = setTimeout(async () => {
      const { route } = await resolveStart();
      if (alive) navigation.reset({ index: 0, routes: [route] });
    }, SPLASH_MS);
    return () => { alive = false; clearTimeout(t); loop.stop(); };
  }, [logo, text, truck, navigation]);

  const truckX = truck.interpolate({ inputRange: [0, 1], outputRange: [-wp(12), ROAD_W] });
  const rise = text.interpolate({ inputRange: [0, 1], outputRange: [hp(2), 0] });

  return (
    <ScreenWrapper bg={primaryColor} barStyle="light-content">
      <Circle size={90} style={{ top: -wp(35), right: -wp(30) }} />
      <Circle size={60} style={{ bottom: hp(14), left: -wp(28) }} />
      <Circle size={30} style={{ bottom: hp(26), right: -wp(8) }} />

      <View style={[BaseStyle.flex, BaseStyle.alignJustifyCenter, { paddingHorizontal: spacings.ExtraLarge }]}>
        <Animated.View style={{ opacity: logo, transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }}>
          <View style={[BaseStyle.alignJustifyCenter, { width: wp(40), height: wp(40), borderRadius: wp(20), backgroundColor: whiteOpacity1 }]}>
            <Logo size={26} light />
          </View>
        </Animated.View>

        <Animated.View style={[BaseStyle.alignItemsCenter, { opacity: text, transform: [{ translateY: rise }], marginTop: spacings.ExtraLarge2x }]}>
          <AppText variant="title" color={whiteColor} style={BaseStyle.textAlign}>{APP_NAME}</AppText>
          <AppText variant="body" color={whiteOpacity7} style={[BaseStyle.textAlign, { marginTop: spacings.normal }]}>{APP_TAGLINE}</AppText>
        </Animated.View>

        <View style={[BaseStyle.overflowHidden, { width: ROAD_W, height: hp(5), marginTop: spacings.ExtraLarge3x, justifyContent: "flex-end" }]}>
          <Animated.View style={[BaseStyle.positionAbsolute, { bottom: spacings.small2x, transform: [{ translateX: truckX }] }]}>
            <AppIcon family="mci" name="truck-fast" size={wp(9)} color={whiteColor} />
          </Animated.View>
          <View style={[BaseStyle.flexDirectionRow, BaseStyle.justifyContentSpaceBetween]}>
            {Array.from({ length: DASHES }).map((_, i) => (
              <View key={i} style={{ width: ROAD_W / (DASHES * 2), height: 3, borderRadius: 2, backgroundColor: whiteOpacity2 }} />
            ))}
          </View>
        </View>
      </View>

      <View style={[BaseStyle.alignItemsCenter, { paddingBottom: hp(5) }]}>
        <ActivityIndicator color={whiteColor} />
        <AppText variant="caption" color={whiteOpacity7} style={{ marginTop: spacings.large }}>{APP_REGION}</AppText>
      </View>
    </ScreenWrapper>
  );
};

export default Splash;
