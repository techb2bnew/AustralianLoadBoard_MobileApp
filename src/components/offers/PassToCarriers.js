import React, { useState } from "react";
import { View } from "react-native";
import { AppButton, AppIcon, AppText, FormSheet, StatusPill, SuccessModal } from "../common";
import { JOB_STEPS, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { money } from "../../services/loads";
import { passToCarriers } from "../../services/offers";
import { whiteColor } from "../../constants/Color";

const T = TEXT.broker;
const CARD = { backgroundColor: whiteColor, borderRadius: spacings.large, padding: spacings.large, shadowColor: "#0F172A", shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 };
const FIELDS = [{ key: "rate", label: T.passRate, placeholder: "e.g. 1500", keyboardType: "decimal-pad", required: true }];

// Broker view of a load they booked from a sender: pass it on to transport companies, then follow the carrier load
const PassToCarriers = ({ booking, child, onChanged, onOpenChild }) => {
  const [sheet, setSheet] = useState(false);
  const [done, setDone] = useState(false);

  const send = async (v) => {
    const n = Number((v.rate || "").replace(/,/g, ""));
    if (!(n > 0)) return TEXT.offers.amountError;
    const res = await passToCarriers(booking.id, n);
    if (res.error) return res.error;
    setSheet(false);
    setDone(true);
    return "";
  };

  return (
    <View style={[CARD, { marginTop: spacings.ExtraLarge }]}>
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginBottom: spacings.normal }]}>
        <AppIcon family="mci" name="truck-fast-outline" size={22} />
        <AppText variant="subheading" style={{ marginLeft: spacings.normal }}>{child ? T.carrierSide : T.passTitle}</AppText>
      </View>
      {child ? (
        <>
          <AppText variant="body" muted>{child.id} · {T.youPay(money(child.agreed_rate ?? child.rate))}</AppText>
          <View style={{ marginTop: spacings.normal }}><StatusPill status={child.status} /></View>
          {child.status === "open" ? <AppText variant="body" muted style={{ marginTop: spacings.normal }}>{T.carrierWaiting}</AppText> : null}
          {child.status === "booked" || child.status === "closed" ? (
            <View style={{ marginTop: spacings.normal }}>
              {child.company ? <AppText variant="body">{T.carrierWho}: {child.company}</AppText> : null}
              {child.step != null ? <AppText variant="body" style={{ marginTop: spacings.xxsmall }}>{T.carrierStep}: {JOB_STEPS[child.step]}</AppText> : null}
            </View>
          ) : null}
          <View style={{ marginTop: spacings.large }}><AppButton title={T.viewCarrierLoad} variant="outline" onPress={() => onOpenChild(child.id)} /></View>
        </>
      ) : (
        <>
          <AppText variant="body" muted>{T.passInfo(money(booking.agreed_rate))}</AppText>
          <View style={{ marginTop: spacings.large }}><AppButton title={T.passCta} icon="send-outline" onPress={() => setSheet(true)} /></View>
        </>
      )}
      <FormSheet visible={sheet} title={T.passSheetTitle} subtitle={T.passSheetSub} fields={FIELDS} submitText={T.passSend} onSubmit={send} onClose={() => setSheet(false)} />
      <SuccessModal visible={done} title={T.passedTitle} message={T.passedMsg} buttonText={TEXT.offers.ok} onPress={() => { setDone(false); onChanged(); }} />
    </View>
  );
};

export default PassToCarriers;
