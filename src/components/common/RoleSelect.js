import React, { useState } from "react";
import { Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import { ROLES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from "../../utils";
import {
  primaryColor, primarySoftColor, whiteColor, borderColor, errorColor, mediumGrayColor, blackOpacity5, lightGrayColor,
} from "../../constants/Color";

const T = TEXT.signup;

const IconTile = ({ icon, on, size = 10 }) => (
  <View style={[BaseStyle.alignJustifyCenter, { width: wp(size), height: wp(size), borderRadius: wp(size) / 3, backgroundColor: on ? primaryColor : primarySoftColor }]}>
    <AppIcon family="mci" name={icon} size={wp(size) * 0.55} color={on ? whiteColor : primaryColor} />
  </View>
);

// Looks like an input; tapping opens a bottom sheet with the roles.
const RoleSelect = ({ label, value, onChange, error }) => {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const current = ROLES.find((r) => r.key === value);
  const ring = error ? errorColor : open ? primaryColor : borderColor;

  const pick = (key) => { onChange(key); setOpen(false); };

  return (
    <View style={[BaseStyle.width100Percent, { marginBottom: spacings.large }]}>
      {label ? <AppText variant="label" style={{ marginBottom: spacings.small }}>{label}</AppText> : null}
      <Pressable
        onPress={() => setOpen(true)}
        style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.borderRadius10, BaseStyle.borderWidth1, { height: hp(5.5), paddingHorizontal: spacings.large, backgroundColor: whiteColor, borderColor: ring }]}
      >
        {current ? <View style={{ marginRight: spacings.normalx }}><IconTile icon={current.icon} on size={7.5} /></View> : <AppIcon name="briefcase-outline" style={{ marginRight: spacings.normalx }} />}
        <AppText variant="body" color={current ? undefined : mediumGrayColor} style={BaseStyle.flex}>{current ? current.label : T.rolePlaceholder}</AppText>
        <AppIcon name="chevron-down" />
      </Pressable>
      {error ? <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.xsmall }}>{error}</AppText> : null}

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={[BaseStyle.flex, BaseStyle.justifyContentEnd, { backgroundColor: blackOpacity5 }]} onPress={() => setOpen(false)}>
          <Pressable style={{ backgroundColor: whiteColor, borderTopLeftRadius: spacings.ExtraLarge, borderTopRightRadius: spacings.ExtraLarge, padding: spacings.ExtraLarge, paddingBottom: insets.bottom + spacings.ExtraLarge }}>
            <View style={[BaseStyle.alignSelfCenter, { width: wp(10), height: 4, borderRadius: 2, backgroundColor: lightGrayColor, marginBottom: spacings.large }]} />
            <AppText variant="heading" style={{ marginBottom: spacings.large }}>{T.roleSheetTitle}</AppText>
            {ROLES.map((r, i) => {
              const on = value === r.key;
              return (
                <Pressable
                  key={r.key}
                  onPress={() => pick(r.key)}
                  style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { paddingVertical: spacings.large, borderTopWidth: i ? 1 : 0, borderColor }]}
                >
                  <IconTile icon={r.icon} on={on} />
                  <View style={[BaseStyle.flex, { marginHorizontal: spacings.large }]}>
                    <AppText variant="subheading">{r.label}</AppText>
                    <AppText variant="caption" muted style={{ marginTop: spacings.xxsmall }}>{r.description}</AppText>
                  </View>
                  {on ? <AppIcon name="checkmark-circle" size={24} color={primaryColor} /> : null}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default RoleSelect;
