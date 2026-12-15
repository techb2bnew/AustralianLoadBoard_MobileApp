import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { AppButton, AppIcon, AppInput, AppText, DocRows, OptionSelect, ScreenWrapper, SuccessModal } from "../../components/common";
import { AU_STATES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { getFullProfile, saveProfile } from "../../services/profile";
import { ABN_MAX, cleanAbn, cleanPhone, isAbn, isAuMobile, PHONE_MAX } from "../Auth/validation";
import { primaryColor, whiteColor, borderColor, errorColor } from "../../constants/Color";

const T = TEXT.sender.edit;

const EditProfile = ({ navigation }) => {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", state: "", business: "", abn: "" });
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [done, setDone] = useState(false);
  const set = (k) => (v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  useEffect(() => {
    getFullProfile().then((r) => {
      if (r.error) { setLoadError(r.error); return; }
      setProfile(r.profile);
      setForm({ name: r.profile.full_name || "", phone: r.profile.phone || "", state: r.profile.state || "", business: r.company?.name || "", abn: r.company?.abn || "" });
    });
  }, []);

  const hasCompany = !!profile?.company_id;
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
    const res = await saveProfile(profile, { name: form.name, phone: form.phone, state: form.state, business: hasCompany ? form.business : undefined, abn: form.abn });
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
          <AppInput required label={T.name} icon="person-outline" value={form.name} onChangeText={set("name")} error={errors.name} />
          <AppInput required label={T.phone} icon="call-outline" value={form.phone} onChangeText={(v) => set("phone")(cleanPhone(v))} keyboardType="phone-pad" maxLength={PHONE_MAX} error={errors.phone} />
          <OptionSelect required label={T.state} value={form.state} options={AU_STATES} placeholder={TEXT.signup.statePlaceholder} sheetTitle={TEXT.signup.stateSheetTitle} onChange={set("state")} error={errors.state} />
          {hasCompany ? (
            <>
              <AppInput required label={T.business} icon="business-outline" value={form.business} onChangeText={set("business")} error={errors.business} />
              <AppInput required label={T.abn} icon="document-text-outline" value={form.abn} onChangeText={(v) => set("abn")(cleanAbn(v))} keyboardType="number-pad" maxLength={ABN_MAX} error={errors.abn} />
              <AppText variant="caption" muted style={{ marginBottom: spacings.large }}>{T.abnNote}</AppText>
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
      <SuccessModal visible={done} title={T.saved} message={T.savedMsg} buttonText={T.ok} onPress={() => { setDone(false); navigation.goBack(); }} />
    </ScreenWrapper>
  );
};

const local = { back: { width: 40, height: 40, borderRadius: 20, backgroundColor: whiteColor, borderWidth: 1, borderColor } };

export default EditProfile;
