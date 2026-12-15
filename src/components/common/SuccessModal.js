import React from "react";
import { Modal, View } from "react-native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import AppButton from "./AppButton";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { whiteColor, successColor, successSoftColor, blackOpacity5 } from "../../constants/Color";

const SuccessModal = ({ visible, title, message, buttonText, onPress }) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onPress}>
    <View style={[BaseStyle.flex, BaseStyle.alignJustifyCenter, { backgroundColor: blackOpacity5, padding: spacings.ExtraLarge }]}>
      <View style={[BaseStyle.width100Percent, BaseStyle.alignItemsCenter, BaseStyle.borderRadius10, { backgroundColor: whiteColor, padding: spacings.ExtraLarge, borderRadius: spacings.ExtraLarge }]}>
        <View style={[BaseStyle.alignJustifyCenter, { width: wp(26), height: wp(26), borderRadius: wp(13), backgroundColor: successSoftColor }]}>
          <View style={[BaseStyle.alignJustifyCenter, { width: wp(18), height: wp(18), borderRadius: wp(9), backgroundColor: successColor }]}>
            <AppIcon name="checkmark" size={wp(11)} color={whiteColor} />
          </View>
        </View>
        <AppText variant="heading" style={[BaseStyle.textAlign, { marginTop: spacings.ExtraLarge }]}>{title}</AppText>
        <AppText variant="body" muted style={[BaseStyle.textAlign, { marginTop: spacings.normal, marginBottom: spacings.ExtraLarge }]}>{message}</AppText>
        <AppButton title={buttonText} onPress={onPress} />
      </View>
    </View>
  </Modal>
);

export default SuccessModal;
