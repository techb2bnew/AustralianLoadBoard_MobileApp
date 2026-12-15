import React, { useCallback, useEffect, useState } from "react";
import useLive from "../../hooks/useLive";
import { View } from "react-native";
import { AppButton, AppText, ConfirmDialog, FormSheet, SuccessModal } from "../common";
import { TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { money } from "../../services/loads";
import { answerCounter, bookLoad, getOffers, makeOffer, withdrawOffer } from "../../services/offers";
import { whiteColor, primaryColor, primarySoftColor, warningColor, warningSoftColor, errorColor } from "../../constants/Color";

const T = TEXT.offers;
const CARD = { backgroundColor: whiteColor, borderRadius: spacings.large, padding: spacings.large, shadowColor: "#0F172A", shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 };
const FIELDS = [
  { key: "amount", label: T.amount, placeholder: T.amountPlaceholder, keyboardType: "decimal-pad", required: true },
  { key: "message", label: T.message, placeholder: T.messagePlaceholder, multiline: false },
];

// What a transport company can do on an open load from the board: book it, or send / answer an offer
const CarrierActions = ({ load, onBooked, broker }) => {
  const [offer, setOffer] = useState(null);
  const [askBook, setAskBook] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [recounter, setRecounter] = useState(false);
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const res = await getOffers(load.id);
    if (!res.error) setOffer(res.offers.find((o) => o.status === "pending") || null);
  }, [load.id]);
  useEffect(() => { refresh(); }, [refresh]);
  useLive(["offers"], refresh);

  const book = async () => {
    setBusy(true);
    const res = await bookLoad(load.id);
    setBusy(false);
    setAskBook(false);
    if (res.error) setError(res.error); else setDone("booked");
  };
  const send = async (v) => {
    const n = Number((v.amount || "").replace(/,/g, ""));
    if (!(n > 0)) return T.amountError;
    const res = await makeOffer(load.id, n, (v.message || "").trim());
    if (res.error) return res.error;
    setSheet(false);
    setDone("offer");
    refresh();
    return "";
  };
  const answer = async (action) => {
    setBusy(true);
    const res = await answerCounter(offer.id, action);
    setBusy(false);
    if (res.error) { setError(res.error); return; }
    if (action === "accept") setDone("booked"); else refresh();
  };
  const counterBack = async (v) => {
    const n = Number((v.amount || "").replace(/,/g, ""));
    if (!(n > 0)) return T.amountError;
    const res = await answerCounter(offer.id, "counter", n, (v.message || "").trim());
    if (res.error) return res.error;
    setRecounter(false);
    refresh();
    return "";
  };
  const withdraw = async () => {
    setBusy(true);
    const res = await withdrawOffer(offer.id);
    setBusy(false);
    if (res.error) setError(res.error); else refresh();
  };

  const countered = offer && offer.counter_amount != null;
  return (
    <View style={{ marginTop: spacings.ExtraLarge }}>
      {offer ? (
        <View style={CARD}>
          <AppText variant="subheading">{T.mine}</AppText>
          <AppText variant="body" muted style={{ marginTop: spacings.xsmall }}>{T.yourOffer(money(offer.amount))}</AppText>
          <View style={[BaseStyle.alignSelfStart, { backgroundColor: countered ? warningSoftColor : primarySoftColor, borderRadius: spacings.ExtraLarge, paddingHorizontal: spacings.normalx, paddingVertical: spacings.xsmall, marginTop: spacings.normal }]}>
            <AppText variant="caption" color={countered ? warningColor : primaryColor}>{countered ? T.waitingForYou : T.waitingSender}</AppText>
          </View>
          {countered ? (
            <>
              <AppText variant="heading" color={primaryColor} style={{ marginTop: spacings.large }}>{T.senderCounter(money(offer.counter_amount))}</AppText>
              {offer.counter_message ? <AppText variant="body" muted style={{ marginTop: spacings.xsmall }}>{offer.counter_message}</AppText> : null}
              <View style={[BaseStyle.flexDirectionRow, { marginTop: spacings.large }]}>
                <View style={[BaseStyle.flex, { marginRight: spacings.small }]}><AppButton title={T.declineCounter} variant="outline" disabled={busy} onPress={() => answer("decline")} /></View>
                <View style={[BaseStyle.flex, { marginHorizontal: spacings.small }]}><AppButton title={T.counterBack} variant="outline" disabled={busy} onPress={() => setRecounter(true)} /></View>
                <View style={[BaseStyle.flex, { marginLeft: spacings.small }]}><AppButton title={T.acceptCounter} loading={busy} onPress={() => answer("accept")} /></View>
              </View>
            </>
          ) : (
            <View style={{ marginTop: spacings.large }}><AppButton title={T.withdraw} variant="outline" disabled={busy} onPress={withdraw} /></View>
          )}
        </View>
      ) : (
        <>
          <AppButton title={T.bookNowFor(money(load.rate))} icon="checkmark-circle-outline" onPress={() => setAskBook(true)} />
          {load.negotiable ? <AppButton title={T.makeOffer} icon="pricetag-outline" variant="outline" onPress={() => setSheet(true)} style={{ marginTop: spacings.normal }} /> : <AppText variant="caption" muted style={[BaseStyle.textAlign, { marginTop: spacings.normal }]}>{T.fixedNote}</AppText>}
        </>
      )}
      {error ? <AppText variant="caption" color={errorColor} style={[BaseStyle.textAlign, { marginTop: spacings.large }]}>{error}</AppText> : null}

      <ConfirmDialog visible={askBook} title={T.bookTitle} message={T.bookMsg(money(load.rate))} confirmText={T.bookYes} cancelText={T.cancel} icon="checkmark-circle-outline" loading={busy} onConfirm={book} onCancel={() => setAskBook(false)} />
      <FormSheet visible={sheet} title={T.offerTitle} subtitle={T.offerSub} fields={FIELDS} submitText={T.send} onSubmit={send} onClose={() => setSheet(false)} />
      <FormSheet visible={recounter} title={T.counterBackTitle} subtitle={T.counterBackSub} fields={FIELDS} submitText={T.send} onSubmit={counterBack} onClose={() => setRecounter(false)} />
      <SuccessModal
        visible={!!done}
        title={done === "booked" ? T.booked : T.offerSent}
        message={done === "booked" ? (broker ? T.bookedMsgBroker : T.bookedMsg) : T.offerSentMsg}
        buttonText={T.ok}
        onPress={() => { const was = done; setDone(""); if (was === "booked") onBooked(); }}
      />
    </View>
  );
};

export default CarrierActions;
