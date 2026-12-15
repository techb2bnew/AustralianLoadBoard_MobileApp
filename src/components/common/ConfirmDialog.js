import React from "react";
import { ActivityIndicator, Modal, Pressable, View } from "react-native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { whiteColor, blackOpacity5, primaryColor, primarySoftColor, errorColor, errorSoftColor, borderColor } from "../../constants/Color";

// Confirmation popup. danger = red (delete / remove), otherwise teal. Shows a spinner on the confirm button while `loading`.
const ConfirmDialog = ({ visible, title, message, confirmText, cancelText, danger, icon, loading, onConfirm, onCancel }) => {
  const tone = danger ? errorColor : primaryColor;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={loading ? undefined : onCancel}>
      <View style={[BaseStyle.flex, BaseStyle.alignJustifyCenter, { backgroundColor: blackOpacity5, padding: spacings.ExtraLarge }]}>
        <View style={[BaseStyle.width100Percent, BaseStyle.alignItemsCenter, { backgroundColor: whiteColor, borderRadius: spacings.ExtraLarge, padding: spacings.ExtraLarge }]}>
          <View style={[BaseStyle.alignJustifyCenter, { width: wp(18), height: wp(18), borderRadius: wp(9), backgroundColor: danger ? errorSoftColor : primarySoftColor }]}>
            <AppIcon name={icon || (danger ? "warning-outline" : "help-circle-outline")} size={wp(9)} color={tone} />
          </View>
          <AppText variant="heading" style={[BaseStyle.textAlign, { marginTop: spacings.large }]}>{title}</AppText>
          {message ? <AppText variant="body" muted style={[BaseStyle.textAlign, { marginTop: spacings.normal }]}>{message}</AppText> : null}
          <View style={[BaseStyle.flexDirectionRow, BaseStyle.width100Percent, { marginTop: spacings.ExtraLarge }]}>
            <Pressable onPress={onCancel} disabled={loading} style={[BaseStyle.flex, BaseStyle.alignJustifyCenter, { height: wp(12), borderRadius: spacings.large, borderWidth: 1.5, borderColor, marginRight: spacings.normal, opacity: loading ? 0.5 : 1 }]}>
              <AppText variant="subheading">{cancelText}</AppText>
            </Pressable>
            <Pressable onPress={onConfirm} disabled={loading} style={[BaseStyle.flex, BaseStyle.alignJustifyCenter, { height: wp(12), borderRadius: spacings.large, backgroundColor: tone, marginLeft: spacings.normal }]}>
              {loading ? <ActivityIndicator color={whiteColor} /> : <AppText variant="subheading" color={whiteColor}>{confirmText}</AppText>}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ConfirmDialog;
