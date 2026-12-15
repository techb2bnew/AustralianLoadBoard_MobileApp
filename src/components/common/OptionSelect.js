import React, { useState } from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import FieldLabel from "./FieldLabel";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from "../../utils";
import { primaryColor, whiteColor, borderColor, errorColor, mediumGrayColor, blackOpacity5, lightGrayColor } from "../../constants/Color";

// Looks like an input; tapping opens a bottom sheet with a plain list of options ({ key, label }).
const OptionSelect = ({ label, required, value, options, placeholder, sheetTitle, icon = "location-outline", onChange, error }) => {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const current = options.find((o) => o.key === value);
  const ring = error ? errorColor : open ? primaryColor : borderColor;
  const pick = (key) => { onChange(key); setOpen(false); };

  return (
    <View style={[BaseStyle.width100Percent, { marginBottom: spacings.large }]}>
      <FieldLabel label={label} required={required} />
      <Pressable
        onPress={() => setOpen(true)}
        style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.borderRadius10, BaseStyle.borderWidth1, { height: hp(5.5), paddingHorizontal: spacings.large, backgroundColor: whiteColor, borderColor: ring }]}
      >
        <AppIcon name={icon} style={{ marginRight: spacings.normalx }} />
        <AppText variant="body" color={current ? undefined : mediumGrayColor} style={BaseStyle.flex}>{current ? current.label : placeholder}</AppText>
        <AppIcon name="chevron-down" />
      </Pressable>
      {error ? <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.xsmall }}>{error}</AppText> : null}

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={[BaseStyle.flex, BaseStyle.justifyContentEnd, { backgroundColor: blackOpacity5 }]} onPress={() => setOpen(false)}>
          <Pressable style={{ backgroundColor: whiteColor, borderTopLeftRadius: spacings.ExtraLarge, borderTopRightRadius: spacings.ExtraLarge, padding: spacings.ExtraLarge, paddingBottom: insets.bottom + spacings.ExtraLarge, maxHeight: hp(70) }}>
            <View style={[BaseStyle.alignSelfCenter, { width: wp(10), height: 4, borderRadius: 2, backgroundColor: lightGrayColor, marginBottom: spacings.large }]} />
            <AppText variant="heading" style={{ marginBottom: spacings.normal }}>{sheetTitle}</AppText>
            <ScrollView showsVerticalScrollIndicator={false}>
              {options.map((o, i) => {
                const on = value === o.key;
                return (
                  <Pressable key={o.key} onPress={() => pick(o.key)} style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { paddingVertical: spacings.large, borderTopWidth: i ? 1 : 0, borderColor }]}>
                    <AppText variant="subheading" color={on ? primaryColor : undefined} style={BaseStyle.flex}>{o.label}</AppText>
                    {on ? <AppIcon name="checkmark-circle" size={24} color={primaryColor} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default OptionSelect;
