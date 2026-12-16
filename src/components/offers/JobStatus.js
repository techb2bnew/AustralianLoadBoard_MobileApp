import React, { useState } from "react";
import { View } from "react-native";
import { AppButton, AppText, ConfirmDialog } from "../common";
import ProofSheet from "./ProofSheet";
import { JOB_STEPS, TEXT } from "../../constants/constant";
import { spacings } from "../../constants/Fonts";
import { advanceJob } from "../../services/offers";
import { whiteColor, errorColor } from "../../constants/Color";

const T = TEXT.carrier;
const CARD = { backgroundColor: whiteColor, borderRadius: spacings.large, padding: spacings.large, shadowColor: "#0F172A", shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 };

// The transport company moves the job to its next step (the driver will do the same from their own screen later)
const JobStatus = ({ booking, onChanged }) => {
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [proofOpen, setProofOpen] = useState(false);
  const done = booking.step >= 5;
  const next = JOB_STEPS[booking.step + 1];

  const confirm = async () => {
    setBusy(true);
    const res = await advanceJob(booking.id);
    setBusy(false);
    setAsk(false);
    if (res.error) setError(res.error); else { setError(""); onChanged(); }
  };

  return (
    <View style={[CARD, { marginTop: spacings.ExtraLarge }]}>
      <AppText variant="subheading">{T.statusTitle}</AppText>
      {done ? (
        <AppText variant="body" muted style={{ marginTop: spacings.normal }}>{T.jobDone}</AppText>
      ) : !booking.driver_id ? (
        <AppText variant="body" muted style={{ marginTop: spacings.normal }}>{T.needDriver}</AppText>
      ) : (
        <View style={{ marginTop: spacings.large }}>
          {booking.step === 4
            ? <AppButton title={TEXT.proof.ctaButton} icon="camera-outline" onPress={() => setProofOpen(true)} />
            : <AppButton title={T.nextStep(next)} icon="arrow-forward-circle-outline" onPress={() => setAsk(true)} />}
        </View>
      )}
      {error ? <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.normal }}>{error}</AppText> : null}
      <ProofSheet visible={proofOpen} bookingId={booking.id} onClose={() => setProofOpen(false)} onDone={() => { setProofOpen(false); setError(""); onChanged(); }} />
      <ConfirmDialog visible={ask} title={T.nextTitle(next)} message={T.nextMsg} confirmText={T.nextYes} cancelText={TEXT.offers.cancel} icon="arrow-forward-circle-outline" loading={busy} onConfirm={confirm} onCancel={() => setAsk(false)} />
    </View>
  );
};

export default JobStatus;
