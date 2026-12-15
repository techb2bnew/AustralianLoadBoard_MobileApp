import React, { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import { BaseStyle } from "../../constants/Style";
import { spacings, style as fonts } from "../../constants/Fonts";
import { heightPercentageToDP as hp } from "../../utils";
import {
  inkColor, mediumGrayColor, borderColor, primaryColor, errorColor, whiteColor,
} from "../../constants/Color";

const AppInput = ({ label, icon, error, secure, style, ...rest }) => {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secure);
  const ring = error ? errorColor : focused ? primaryColor : borderColor;
  return (
    <View style={[BaseStyle.width100Percent, { marginBottom: spacings.large }, style]}>
      {label ? <AppText variant="label" style={{ marginBottom: spacings.normal }}>{label}</AppText> : null}
      <View
        style={[
          BaseStyle.flexDirectionRow,
          BaseStyle.alignItemsCenter,
          BaseStyle.borderRadius10,
          BaseStyle.borderWidth1,
          { height: hp(5.5), paddingHorizontal: spacings.large, backgroundColor: whiteColor, borderColor: ring },
        ]}
      >
        {icon ? <AppIcon name={icon} style={{ marginRight: spacings.normalx }} /> : null}
        <TextInput
          {...rest}
          secureTextEntry={hidden}
          placeholderTextColor={mediumGrayColor}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[BaseStyle.flex, fonts.fontSizeNormal1x, { color: inkColor, padding: 0 }]}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((v) => !v)} hitSlop={10}>
            <AppIcon name={hidden ? "eye-outline" : "eye-off-outline"} />
          </Pressable>
        ) : null}
      </View>
      {error ? <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.xsmall }}>{error}</AppText> : null}
    </View>
  );
};

export default AppInput;
