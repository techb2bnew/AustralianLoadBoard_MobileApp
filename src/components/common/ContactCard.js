import React, { useEffect, useState } from "react";
import { Linking, Pressable, View } from "react-native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { TEXT } from "../../constants/constant";
import { getContacts } from "../../services/reports";
import { whiteColor, borderColor, primaryColor, errorColor } from "../../constants/Color";

const T = TEXT.sender.contacts;

// The people I can call about a running job (sender, transport company, driver, depending on who I am).
const ContactCard = ({ loadId }) => {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    getContacts(loadId).then((r) => { if (r.error) setError(r.error); else setItems(r.contacts); });
  }, [loadId]);

  const call = async (phone) => {
    setError("");
    try { await Linking.openURL(`tel:${String(phone).replace(/\s/g, "")}`); } catch (e) { setError(T.callFailed); }
  };

  if (!items || items.length === 0) return error ? <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.large }}>{error}</AppText> : null;
  return (
    <View style={{ marginTop: spacings.ExtraLarge }}>
      <AppText variant="heading">{T.title}</AppText>
      <AppText variant="caption" muted style={{ marginTop: spacings.xsmall, marginBottom: spacings.large }}>{T.sub}</AppText>
      {items.map((c) => (
        <View key={`${c.label}-${c.phone}`} style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { backgroundColor: whiteColor, borderColor, borderWidth: 1, borderRadius: spacings.large, padding: spacings.large, marginBottom: spacings.normalx }]}>
          <View style={BaseStyle.flex}>
            <AppText variant="caption" muted>{c.label}</AppText>
            <AppText variant="subheading" numberOfLines={2} style={{ marginTop: spacings.xxsmall }}>{c.name}</AppText>
          </View>
          <Pressable onPress={() => call(c.phone)} style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { backgroundColor: primaryColor, borderRadius: spacings.large, paddingHorizontal: spacings.large, paddingVertical: spacings.normal }]}>
            <AppIcon name="call-outline" size={18} color={whiteColor} />
            <AppText variant="label" color={whiteColor} style={{ marginLeft: spacings.small }}>{T.call}</AppText>
          </Pressable>
        </View>
      ))}
      {error ? <AppText variant="caption" color={errorColor}>{error}</AppText> : null}
    </View>
  );
};

export default ContactCard;
