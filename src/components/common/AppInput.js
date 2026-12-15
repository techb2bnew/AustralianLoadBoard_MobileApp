import React, { useEffect, useRef, useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import FieldLabel from "./FieldLabel";
import { useScrollIntoView } from "./KeyboardScroll";
import { BaseStyle } from "../../constants/Style";
import { spacings, style as fonts } from "../../constants/Fonts";
import { heightPercentageToDP as hp } from "../../utils";
import {
  inkColor, mediumGrayColor, borderColor, primaryColor, errorColor, whiteColor,
} from "../../constants/Color";

const AppInput = ({ label, required, icon, error, secure, style, onFocus, value, onChangeText, ...rest }) => {
  const [focused, setFocused] = useState(false);
  // The text lives here too, so what the keyboard shows never waits for the parent screen to re-render.
  // (On iPhone a controlled field that waits for the parent can drop letters when you type fast.)
  const [text, setText] = useState(value == null ? "" : value);
  const sent = useRef(new Set());
  useEffect(() => {
    if (value == null) return;
    if (value !== "" && sent.current.has(value)) return; // our own echo coming back from the parent
    sent.current.clear();
    setText(value); // changed from outside (for example the form was cleared)
  }, [value]);
  const change = (t) => {
    sent.current.add(t);
    if (sent.current.size > 30) sent.current = new Set([t]);
    setText(t);
    if (onChangeText) onChangeText(t);
  };
  const boxRef = useRef(null);
  const scrollIntoView = useScrollIntoView();
  const [hidden, setHidden] = useState(!!secure);
  const ring = error ? errorColor : focused ? primaryColor : borderColor;
  return (
    <View style={[BaseStyle.width100Percent, { marginBottom: spacings.large }, style]}>
      <FieldLabel label={label} required={required} gap={spacings.normal} />
      <View
        ref={boxRef}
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
          value={text}
          onChangeText={change}
          secureTextEntry={hidden}
          placeholderTextColor={mediumGrayColor}
          onFocus={(e) => { setFocused(true); if (scrollIntoView) scrollIntoView(boxRef.current); if (onFocus) onFocus(e); }}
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
