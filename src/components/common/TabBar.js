import React from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { primaryColor, primaryDarkColor, whiteColor, mediumGrayColor, borderColor } from "../../constants/Color";

// Bottom bar. The tab you are on pops up as a raised teal button; the others are plain icons.
// icons: { RouteName: [inactiveIcon, activeIcon] }
const TabBar = ({ state, descriptors, navigation, icons }) => {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        BaseStyle.flexDirectionRow,
        {
          backgroundColor: whiteColor, paddingTop: spacings.normal, paddingBottom: Math.max(insets.bottom, spacings.normal), paddingHorizontal: spacings.normal,
          borderTopLeftRadius: spacings.ExtraLarge2x, borderTopRightRadius: spacings.ExtraLarge2x, borderTopWidth: 1, borderColor,
          shadowColor: "#0F172A", shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: -4 }, elevation: 16,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const label = descriptors[route.key].options.title ?? route.name;
        const [off, on] = icons[route.name];
        const onPress = () => {
          const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        };
        return (
          <Pressable key={route.key} onPress={onPress} style={[BaseStyle.flex, BaseStyle.alignItemsCenter, BaseStyle.justifyContentEnd]} accessibilityRole="button" accessibilityLabel={label}>
            {focused ? (
              <View style={[BaseStyle.alignJustifyCenter, local.raised]}>
                <AppIcon name={on} size={wp(7)} color={whiteColor} />
              </View>
            ) : (
              <View style={[BaseStyle.alignJustifyCenter, local.flat]}>
                <AppIcon name={off} size={wp(6)} color={mediumGrayColor} />
              </View>
            )}
            <AppText variant="caption" color={focused ? primaryColor : mediumGrayColor}>{label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
};

const local = {
  raised: { width: wp(14), height: wp(14), borderRadius: wp(5), marginTop: -spacings.ExtraLarge, marginBottom: spacings.xsmall, backgroundColor: primaryDarkColor, shadowColor: primaryColor, shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 8 },
  flat: { width: wp(14), height: wp(9), marginBottom: spacings.xsmall },
};

export default TabBar;
