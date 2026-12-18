import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, View } from "react-native";
import { AppButton, AppIcon, AppInput, AppText, Avatar, ConfirmDialog, DocRows, OptionSelect, ScreenWrapper, SuccessModal } from "../../components/common";
import { AU_STATES, TEXT, TRUCK_TYPES } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { getFullProfile, saveProfile } from "../../services/profile";
import { changeAvatar, removeAvatar } from "../../services/avatar";
import { widthPercentageToDP as wp } from "../../utils";
import { ABN_MAX, cleanAbn, cleanPhone, isAbn, isAuMobile, PHONE_MAX } from "../Auth/validation";
import { primaryColor, primarySoftColor, whiteColor, borderColor, errorColor } from "../../constants/Color";

const T = TEXT.sender.edit;

const EditProfile = ({ navigation }) => {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", state: "", business: "", abn: "", trucks: [] });
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [done, setDone] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [askRemove, setAskRemove] = useState(false);
  const set = (k) => (v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  useEffect(() => {
    getFullProfile().then((r) => {
      if (r.error) { setLoadError(r.error); return; }
      setProfile(r.profile);
      setForm({ name: r.profile.full_name || "", phone: r.profile.phone || "", state: r.profile.state || "", business: r.company?.name || "", abn: r.company?.abn || "", trucks: r.company?.truck_types || [] });
    });
  }, []);

  const pickPhoto = () => {
    const run = async (source) => {
      setPhotoError("");
      setPhotoBusy(true);
      const res = await changeAvatar(profile, source);
      setPhotoBusy(false);
      if (res.error) setPhotoError(res.error);
      else if (res.path) setProfile((p) => ({ ...p, avatar_path: res.path }));
    };
    Alert.alert(T.photoPick, T.photoPickSub, [
      { text: TEXT.docs.camera, onPress: () => run("camera") },
      { text: TEXT.docs.gallery, onPress: () => run("gallery") },
      { text: TEXT.docs.cancel, style: "cancel" },
    ]);
  };
  const dropPhoto = async () => {
    setAskRemove(false);
    setPhotoBusy(true);
    const res = await removeAvatar(profile);
    setPhotoBusy(false);
    if (res.error) setPhotoError(res.error); else setProfile((p) => ({ ...p, avatar_path: null }));
  };

  const hasCompany = !!profile?.company_id;
  const isOwnerCarrier = profile?.role === "carrier" && profile?.member_role === "owner";
  const toggleTruck = (k) => setForm((f) => ({ ...f, trucks: f.trucks.includes(k) ? f.trucks.filter((x) => x !== k) : [...f.trucks, k] }));
  const submit = async () => {
    const e = {};
    if (!form.name.trim()) e.name = TEXT.errors.required;
    if (!form.phone) e.phone = TEXT.errors.required; else if (!isAuMobile(form.phone)) e.phone = TEXT.errors.phone;
    if (!form.state) e.state = TEXT.errors.state;
    if (hasCompany) {
      if (!form.business.trim()) e.business = TEXT.errors.required;
      if (!form.abn) e.abn = TEXT.errors.required; else if (!isAbn(form.abn)) e.abn = TEXT.errors.abn;
    }
    setErrors(e);
    setSaveError("");
    if (Object.keys(e).length) return;
    setBusy(true);
    const res = await saveProfile(profile, { name: form.name, phone: form.phone, state: form.state, business: hasCompany ? form.business : undefined, abn: form.abn, truckTypes: isOwnerCarrier ? form.trucks : undefined });
    setBusy(false);
    if (res.error) setSaveError(res.error); else setDone(true);
  };

  return (
    <ScreenWrapper scroll>
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginBottom: spacings.large }]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={[BaseStyle.alignJustifyCenter, local.back]}>
          <AppIcon name="arrow-back" size={22} color={primaryColor} />
        </Pressable>
        <View style={{ marginLeft: spacings.large }}>
          <AppText variant="heading">{T.title}</AppText>
          <AppText variant="caption" muted>{T.sub}</AppText>
        </View>
      </View>

      {!profile && !loadError ? <ActivityIndicator color={primaryColor} style={{ marginTop: spacings.ExtraLarge2x }} /> : null}
      {loadError ? <AppText variant="body" color={errorColor}>{loadError}</AppText> : null}
      {profile ? (
        <>
          <View style={[BaseStyle.alignItemsCenter, { marginBottom: spacings.ExtraLarge }]}>
            <Avatar path={profile.avatar_path} name={form.name} size={wp(28)} radius={wp(8)} variant="title" borderStyle={{ borderWidth: 1, borderColor }} />
            <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginTop: spacings.large, minHeight: 36 }]}>
              {photoBusy ? <ActivityIndicator color={primaryColor} /> : (
                <>
                  <Pressable onPress={pickPhoto} style={local.chip}>
                    <AppText variant="label" color={primaryColor}>{profile.avatar_path ? T.photoChange : T.photoAdd}</AppText>
                  </Pressable>
                  {profile.avatar_path ? (
                    <Pressable onPress={() => setAskRemove(true)} style={[local.chip, { marginLeft: spacings.normal, backgroundColor: whiteColor, borderWidth: 1, borderColor }]}>
                      <AppText variant="label" color={errorColor}>{T.photoRemove}</AppText>
                    </Pressable>
                  ) : null}
                </>
              )}
            </View>
            <AppText variant="caption" muted style={{ marginTop: spacings.small }}>{T.photoNote}</AppText>
            {photoError ? <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.small }}>{photoError}</AppText> : null}
          </View>
          <AppInput required label={T.name} icon="person-outline" value={form.name} onChangeText={set("name")} error={errors.name} />
          <AppInput required label={T.phone} icon="call-outline" value={form.phone} onChangeText={(v) => set("phone")(cleanPhone(v))} keyboardType="phone-pad" maxLength={PHONE_MAX} error={errors.phone} />
          <OptionSelect required label={T.state} value={form.state} options={AU_STATES} placeholder={TEXT.signup.statePlaceholder} sheetTitle={TEXT.signup.stateSheetTitle} onChange={set("state")} error={errors.state} />
          {hasCompany ? (
            <>
              <AppInput required label={T.business} icon="business-outline" value={form.business} onChangeText={set("business")} error={errors.business} />
              <AppInput required label={T.abn} icon="document-text-outline" value={form.abn} onChangeText={(v) => set("abn")(cleanAbn(v))} keyboardType="number-pad" maxLength={ABN_MAX} error={errors.abn} />
              <AppText variant="caption" muted style={{ marginBottom: spacings.large }}>{T.abnNote}</AppText>
              {isOwnerCarrier ? (
                <View style={{ marginBottom: spacings.large }}>
                  <AppText variant="label">{T.trucks}</AppText>
                  <View style={[BaseStyle.flexDirectionRow, { flexWrap: "wrap", marginTop: spacings.normal }]}>
                    {TRUCK_TYPES.map((t) => {
                      const on = form.trucks.includes(t.key);
                      return (
                        <Pressable key={t.key} onPress={() => toggleTruck(t.key)} style={[local.chip, { marginRight: spacings.normal, marginBottom: spacings.normal, backgroundColor: on ? primaryColor : whiteColor, borderWidth: 1, borderColor: on ? primaryColor : borderColor }]}>
                          <AppText variant="label" color={on ? whiteColor : primaryColor}>{t.label}</AppText>
                        </Pressable>
                      );
                    })}
                  </View>
                  <AppText variant="caption" muted>{T.trucksNote}</AppText>
                </View>
              ) : null}
            </>
          ) : null}
          {saveError ? <AppText variant="caption" color={errorColor} style={[BaseStyle.textAlign, { marginBottom: spacings.normal }]}>{saveError}</AppText> : null}
          <AppText variant="heading" style={{ marginTop: spacings.ExtraLarge2x }}>{T.documents}</AppText>
          <AppText variant="caption" muted style={{ marginTop: spacings.xsmall, marginBottom: spacings.large }}>{T.documentsNote}</AppText>
          <DocRows allowUpdate />

          <View style={{ marginTop: spacings.ExtraLarge, marginBottom: spacings.ExtraLarge }}>
            <AppButton title={T.save} icon="checkmark-circle-outline" loading={busy} onPress={submit} />
          </View>
        </>
      ) : null}
      <ConfirmDialog visible={askRemove} title={T.photoRemoveTitle} message={T.photoRemoveMsg} confirmText={T.photoRemove} cancelText={TEXT.docs.cancel} icon="trash-outline" danger onConfirm={dropPhoto} onCancel={() => setAskRemove(false)} />
      <SuccessModal visible={done} title={T.saved} message={T.savedMsg} buttonText={T.ok} onPress={() => { setDone(false); navigation.goBack(); }} />
    </ScreenWrapper>
  );
};

const local = { chip: { backgroundColor: primarySoftColor, borderRadius: spacings.large, paddingHorizontal: spacings.large, paddingVertical: spacings.normal }, back: { width: 40, height: 40, borderRadius: 20, backgroundColor: whiteColor, borderWidth: 1, borderColor } };

export default EditProfile;
