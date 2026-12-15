import React, { useCallback, useEffect, useState } from "react";
import useLive from "../../hooks/useLive";
import { View } from "react-native";
import { AppButton, AppText, ConfirmDialog, FormSheet } from "../common";
import { TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { money } from "../../services/loads";
import { getOffers, respondOffer } from "../../services/offers";
import { whiteColor, borderColor, primaryColor, warningColor, errorColor } from "../../constants/Color";

const T = TEXT.offers;
const CARD = { backgroundColor: whiteColor, borderRadius: spacings.large, padding: spacings.large, shadowColor: "#0F172A", shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 };
const FIELDS = [
  { key: "amount", label: T.counterAmount, placeholder: T.amountPlaceholder, keyboardType: "decimal-pad", required: true },
  { key: "message", label: T.message, placeholder: T.messagePlaceholder },
];

// The sender's list of offers on an open load: accept, decline or counter
const SenderOffers = ({ loadId, onChanged }) => {
  const [offers, setOffers] = useState(null);
  const [ask, setAsk] = useState(null); // { offer, action }
  const [counter, setCounter] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const res = await getOffers(loadId);
    if (!res.error) setOffers(res.offers);
  }, [loadId]);
  useEffect(() => { refresh(); }, [refresh]);
  useLive(["offers"], refresh);

  const confirm = async () => {
    setBusy(true);
    const res = await respondOffer(ask.offer.id, ask.action);
    setBusy(false);
    setAsk(null);
    if (res.error) { setError(res.error); refresh(); return; }
    setError("");
    if (ask.action === "accept") onChanged(); else refresh();
  };
  const sendCounter = async (v) => {
    const n = Number((v.amount || "").replace(/,/g, ""));
    if (!(n > 0)) return T.amountError;
    const res = await respondOffer(counter.id, "counter", n, (v.message || "").trim());
    if (res.error) return res.error;
    setCounter(null);
    refresh();
    return "";
  };

  const open = (offers || []).filter((o) => o.status === "pending");
  if (offers && open.length === 0) return null;
  return (
    <View style={{ marginTop: spacings.ExtraLarge }}>
      <AppText variant="heading" style={{ marginBottom: spacings.large }}>{T.sectionTitle} {offers ? `(${open.length})` : ""}</AppText>
      {open.map((o) => {
        const waiting = o.counter_amount != null;
        return (
          <View key={o.id} style={[CARD, { marginBottom: spacings.normalx }]}>
            <AppText variant="caption" muted>{T.from(o.company)}</AppText>
            <AppText variant="title" color={primaryColor} style={{ marginTop: spacings.xsmall }}>{money(o.amount)}</AppText>
            {o.message ? <AppText variant="body" muted style={{ marginTop: spacings.xsmall }}>{o.message}</AppText> : null}
            {waiting ? (
              <View style={{ marginTop: spacings.normal, paddingTop: spacings.normal, borderTopWidth: 1, borderColor }}>
                <AppText variant="label" color={warningColor}>{T.senderCounter(money(o.counter_amount)).replace("Sender asked", "You asked")}</AppText>
                <AppText variant="caption" muted style={{ marginTop: spacings.xxsmall }}>{T.waitingSender.replace("sender", "company")}</AppText>
              </View>
            ) : (
              <View style={[BaseStyle.flexDirectionRow, { marginTop: spacings.large }]}>
                <View style={[BaseStyle.flex, { marginRight: spacings.xsmall }]}><AppButton title={T.decline} variant="outline" onPress={() => setAsk({ offer: o, action: "decline" })} /></View>
                <View style={[BaseStyle.flex, { marginHorizontal: spacings.xsmall }]}><AppButton title={T.counter} variant="outline" onPress={() => setCounter(o)} /></View>
                <View style={[BaseStyle.flex, { marginLeft: spacings.xsmall }]}><AppButton title={T.accept} onPress={() => setAsk({ offer: o, action: "accept" })} /></View>
              </View>
            )}
          </View>
        );
      })}
      {error ? <AppText variant="caption" color={errorColor}>{error}</AppText> : null}
      <ConfirmDialog
        visible={!!ask}
        danger={ask?.action === "decline"}
        title={ask?.action === "accept" ? T.acceptTitle : T.declineTitle}
        message={ask?.action === "accept" ? T.acceptMsg(ask.offer.company, money(ask.offer.amount)) : T.declineMsg}
        confirmText={ask?.action === "accept" ? T.acceptYes : T.declineYes}
        cancelText={T.cancel}
        loading={busy}
        onConfirm={confirm}
        onCancel={() => setAsk(null)}
      />
      <FormSheet visible={!!counter} title={T.counterTitle} subtitle={T.counterSub} fields={FIELDS} submitText={T.counterSend} onSubmit={sendCounter} onClose={() => setCounter(null)} />
    </View>
  );
};

export default SenderOffers;
