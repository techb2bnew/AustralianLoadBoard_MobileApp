import React, { useCallback, useState } from "react";
import { Image, Pressable, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import useLive from "../../hooks/useLive";
import { AppIcon, AppText, ImageViewer } from "../common";
import { TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { getProof } from "../../services/pod";
import { prettyDate } from "../../services/loads";
import { whiteColor, primaryColor } from "../../constants/Color";

const T = TEXT.proof;
const SIZE = wp(24);
const CARD = { backgroundColor: whiteColor, borderRadius: spacings.large, padding: spacings.large, shadowColor: "#0F172A", shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 };

// Proof of delivery of a finished job: photos, who received the load, note and time. Shows nothing when there is no proof.
const ProofCard = ({ bookingId }) => {
  const [proof, setProof] = useState(null);
  const [viewer, setViewer] = useState({ open: false, uri: "" });
  const load = useCallback(async () => { const r = await getProof(bookingId); if (!r.error) setProof(r.proof); }, [bookingId]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLive(["bookings"], load);
  if (!proof) return null;
  const at = proof.submitted_at ? `${prettyDate(proof.submitted_at.slice(0, 10))}, ${new Date(proof.submitted_at).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}` : "";
  return (
    <View style={[CARD, { marginTop: spacings.ExtraLarge }]}>
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter]}>
        <AppIcon name="checkmark-done-circle-outline" size={wp(6)} color={primaryColor} />
        <AppText variant="subheading" style={{ marginLeft: spacings.normal }}>{T.cardTitle}</AppText>
      </View>
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.flexWrap, { marginTop: spacings.large }]}>
        {proof.urls.map((u) => (
          <Pressable key={u} onPress={() => setViewer({ open: true, uri: u })} style={{ marginRight: spacings.normal, marginBottom: spacings.normal }}>
            <Image source={{ uri: u }} style={{ width: SIZE, height: SIZE, borderRadius: spacings.normal }} />
          </Pressable>
        ))}
      </View>
      <AppText variant="caption" muted>{T.receivedBy}</AppText>
      <AppText variant="subheading">{proof.receiver_name}</AppText>
      {proof.note ? <><AppText variant="caption" muted style={{ marginTop: spacings.normal }}>{T.note}</AppText><AppText variant="body">{proof.note}</AppText></> : null}
      {at ? <AppText variant="caption" muted style={{ marginTop: spacings.normal }}>{at}</AppText> : null}
      <ImageViewer visible={viewer.open} title={T.cardTitle} uri={viewer.uri} onClose={() => setViewer({ open: false, uri: "" })} />
    </View>
  );
};

export default ProofCard;
