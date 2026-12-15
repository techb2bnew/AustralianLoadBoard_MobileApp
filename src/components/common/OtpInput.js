import React, { useRef, useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import AppText from "./AppText";
import { BaseStyle } from "../../constants/Style";
import { spacings, style as fonts } from "../../constants/Fonts";
import { heightPercentageToDP as hp } from "../../utils";
import { inkColor, whiteColor, borderColor, primaryColor, errorColor } from "../../constants/Color";

// One hidden input drives N visible boxes
const OtpInput = ({ value, onChange, length = 6, error }) => {
  const ref = useRef(null);
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ marginBottom: spacings.large }}>
      <Pressable onPress={() => ref.current && ref.current.focus()} style={[BaseStyle.flexDirectionRow, BaseStyle.justifyContentSpaceBetween]}>
        {Array.from({ length }).map((_, i) => {
          const active = focused && i === Math.min(value.length, length - 1);
          const ring = error ? errorColor : active ? primaryColor : borderColor;
          return (
            <View
              key={i}
              style={[BaseStyle.alignJustifyCenter, BaseStyle.borderRadius10, { width: "14.5%", height: hp(7.5), backgroundColor: whiteColor, borderWidth: active ? 2 : 1, borderColor: ring }]}
            >
              <AppText variant="heading" color={inkColor}>{value[i] || ""}</AppText>
            </View>
          );
        })}
      </Pressable>
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, "").slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[BaseStyle.positionAbsolute, fonts.fontSizeNormal, local.hidden]}
      />
      {error ? <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.small }}>{error}</AppText> : null}
    </View>
  );
};

const local = { hidden: { opacity: 0, width: 1, height: 1 } };

export default OtpInput;
