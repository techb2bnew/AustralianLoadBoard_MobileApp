import React, { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Modal, Pressable, View } from "react-native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import { TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { getContact } from "../../services/contact";
import { whiteColor, blackOpacity5, primaryColor, primarySoftColor, borderColor, errorColor } from "../../constants/Color";

const T = TEXT.contact;

const Line = ({ icon, label, value, onPress, last }) => (
  <Pressable onPress={onPress} disabled={!onPress} style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { paddingVertical: spacings.large, borderBottomWidth: last ? 0 : 1, borderColor }]}>
    <View style={[BaseStyle.alignJustifyCenter, { width: wp(10), height: wp(10), borderRadius: wp(3), backgroundColor: primarySoftColor }]}>
      <AppIcon name={icon} size={wp(5)} color={primaryColor} />
    </View>
    <View style={[BaseStyle.flex, { marginLeft: spacings.large }]}>
      <AppText variant="caption" muted>{label}</AppText>
      <AppText variant="subheading" color={onPress ? primaryColor : undefined} style={{ marginTop: spacings.xxsmall }}>{value}</AppText>
    </View>
  </Pressable>
);

// "Contact us" popup. Shows only the details the admin team filled in; email and phone open the mail / phone app.
const ContactSheet = ({ visible, onClose }) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [openError, setOpenError] = useState("");

  useEffect(() => {
    if (!visible) return;
    setData(null); setError(""); setOpenError("");
    getContact().then((r) => { if (r.error) setError(T.failed); else setData(r); });
  }, [visible]);

  const open = (url) => { setOpenError(""); Linking.openURL(url).catch(() => setOpenError(T.cannotOpen)); };
  const lines = data ? [
    data.email && { icon: "mail-outline", label: T.email, value: data.email, onPress: () => open(`mailto:${data.email}`) },
    data.phone && { icon: "call-outline", label: T.phone, value: data.phone, onPress: () => open(`tel:${data.phone.replace(/[^0-9+]/g, "")}`) },
    data.hours && { icon: "time-outline", label: T.hours, value: data.hours },
    data.address && { icon: "location-outline", label: T.address, value: data.address },
  ].filter(Boolean) : [];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[BaseStyle.flex, BaseStyle.alignJustifyCenter, { backgroundColor: blackOpacity5, padding: spacings.ExtraLarge }]}>
        <View style={[BaseStyle.width100Percent, { backgroundColor: whiteColor, borderRadius: spacings.ExtraLarge, padding: spacings.ExtraLarge }]}>
          <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter]}>
            <View style={BaseStyle.flex}>
              <AppText variant="heading">{T.title}</AppText>
              <AppText variant="caption" muted>{T.sub}</AppText>
            </View>
            <Pressable onPress={onClose} hitSlop={10}><AppIcon name="close" size={24} /></Pressable>
          </View>
          <View style={{ marginTop: spacings.large }}>
            {!data && !error ? <ActivityIndicator color={primaryColor} style={{ marginVertical: spacings.ExtraLarge }} /> : null}
            {error ? <AppText variant="body" color={errorColor}>{error}</AppText> : null}
            {data && lines.length === 0 ? <AppText variant="body" muted>{T.empty}</AppText> : null}
            {lines.map((l, i) => <Line key={l.label} {...l} last={i === lines.length - 1} />)}
            {openError ? <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.normal }}>{openError}</AppText> : null}
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ContactSheet;
