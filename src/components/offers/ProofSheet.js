import React, { useState } from "react";
import { Alert, Image, KeyboardAvoidingView, Modal, Pressable, ScrollView, View } from "react-native";
import { AppButton, AppIcon, AppInput, AppText } from "../common";
import { TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { MAX_PHOTOS, pickProofPhoto, submitProof } from "../../services/pod";
import { whiteColor, blackOpacity5, errorColor, primaryColor, primarySoftColor, borderColor } from "../../constants/Color";

const T = TEXT.proof;
const SIZE = wp(24);

// Bottom sheet for the last job step: 1-3 delivery photos, who received the load, and an optional note.
const ProofSheet = ({ visible, bookingId, onClose, onDone }) => {
  const [photos, setPhotos] = useState([]);
  const [receiver, setReceiver] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => { setPhotos([]); setReceiver(""); setNote(""); setError(""); };
  const close = () => { if (busy) return; reset(); onClose(); };

  const add = () => {
    const run = async (source) => {
      setError("");
      const res = await pickProofPhoto(source);
      if (res.cancelled) return;
      if (res.error) { setError(res.error); return; }
      setPhotos((p) => [...p, res.asset].slice(0, MAX_PHOTOS));
    };
    Alert.alert(T.addPhoto, T.pickSub, [
      { text: TEXT.docs.camera, onPress: () => run("camera") },
      { text: TEXT.docs.gallery, onPress: () => run("gallery") },
      { text: TEXT.docs.cancel, style: "cancel" },
    ]);
  };

  const submit = async () => {
    if (!photos.length) { setError(T.needPhoto); return; }
    if (receiver.trim().length < 2) { setError(T.needReceiver); return; }
    setBusy(true);
    const res = await submitProof(bookingId, receiver.trim(), note.trim(), photos);
    setBusy(false);
    if (res.error) { setError(res.error); return; }
    reset();
    onDone();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView style={BaseStyle.flex} behavior="padding">
        <Pressable style={[BaseStyle.flex, { backgroundColor: blackOpacity5 }]} onPress={close} />
        <View style={{ backgroundColor: whiteColor, borderTopLeftRadius: spacings.ExtraLarge, borderTopRightRadius: spacings.ExtraLarge, padding: spacings.large + 1, paddingBottom: spacings.ExtraLarge, maxHeight: "90%" }}>
          <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter]}>
            <AppText variant="heading" style={BaseStyle.flex}>{T.title}</AppText>
            <Pressable onPress={close} hitSlop={10}><AppIcon name="close" size={24} /></Pressable>
          </View>
          <AppText variant="body" muted style={{ marginTop: spacings.small, marginBottom: spacings.large }}>{T.sub}</AppText>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <AppText variant="label" style={{ marginBottom: spacings.normal }}>{T.photos} <AppText variant="label" color={errorColor}>*</AppText></AppText>
            <View style={[BaseStyle.flexDirectionRow, BaseStyle.flexWrap, { marginBottom: spacings.large }]}>
              {photos.map((a, i) => (
                <View key={a.uri || i} style={{ width: SIZE, height: SIZE, marginRight: spacings.normal, marginBottom: spacings.normal }}>
                  <Image source={{ uri: a.uri }} style={{ width: SIZE, height: SIZE, borderRadius: spacings.normal }} />
                  <Pressable onPress={() => setPhotos((p) => p.filter((_, j) => j !== i))} hitSlop={8} style={[BaseStyle.positionAbsolute, BaseStyle.alignJustifyCenter, { top: -6, right: -6, width: 24, height: 24, borderRadius: 12, backgroundColor: errorColor }]}>
                    <AppIcon name="close" size={14} color={whiteColor} />
                  </Pressable>
                </View>
              ))}
              {photos.length < MAX_PHOTOS ? (
                <Pressable onPress={add} style={[BaseStyle.alignJustifyCenter, { width: SIZE, height: SIZE, borderRadius: spacings.normal, borderWidth: 1.5, borderStyle: "dashed", borderColor: primaryColor, backgroundColor: primarySoftColor }]}>
                  <AppIcon name="camera-outline" size={wp(7)} color={primaryColor} />
                  <AppText variant="caption" color={primaryColor}>{T.addPhoto}</AppText>
                </Pressable>
              ) : null}
            </View>
            <AppInput required label={T.receiver} icon="person-outline" placeholder={T.receiverPlaceholder} value={receiver} onChangeText={(v) => { setReceiver(v); setError(""); }} maxLength={80} />
            <AppInput label={T.note} icon="document-text-outline" placeholder={T.notePlaceholder} value={note} onChangeText={setNote} maxLength={300} multiline />
          </ScrollView>
          {error ? <AppText variant="caption" color={errorColor} style={{ marginBottom: spacings.normal }}>{error}</AppText> : null}
          <AppButton title={T.submit} icon="checkmark-circle-outline" loading={busy} onPress={submit} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default ProofSheet;
