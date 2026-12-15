import React, { useEffect, useMemo, useState } from "react";
import { Pressable, Switch, View } from "react-native";
import { AppButton, AppIcon, AppInput, AppText, HeaderBand, OptionSelect, ScreenWrapper, SuccessModal } from "../../components/common";
import { AU_STATES, RATE_TYPES, TEXT, TRUCK_TYPES } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { dateOptions, getCategories, postLoad } from "../../services/loads";
import { widthPercentageToDP as wp } from "../../utils";
import { primaryColor, borderColor, errorColor, whiteColor, whiteOpacity2, whiteOpacity7, mediumGrayColor } from "../../constants/Color";

import { OVERLAP } from "../../components/common/HeaderBand";

const T = TEXT.sender;
const EMPTY = { category: "", fromSuburb: "", fromState: "", toSuburb: "", toState: "", pickup: "", delivery: "", truck: "", weight: "", pallets: "", litres: "", rate: "", rateType: "per load", negotiable: false, notes: "" };
const digits = (v) => v.replace(/\D/g, "").slice(0, 7);
const money = (v) => v.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 9);

const Section = ({ title }) => <AppText variant="heading" style={{ marginTop: spacings.large, marginBottom: spacings.large }}>{title}</AppText>;

const PostLoad = ({ navigation, route }) => {
  const pushed = route?.name === "PostLoadFull";
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [done, setDone] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const set = (k) => (v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  useEffect(() => {
    getCategories().then((r) => { if (r.error) setLoadError(r.error); else setCategories(r.categories); });
  }, []);

  const catOptions = useMemo(() => categories.map((c) => ({ key: c.id, label: c.name })), [categories]);
  const dates = useMemo(() => dateOptions(), []);
  const deliveryDates = useMemo(() => dates.filter((d) => !form.pickup || d.key >= form.pickup), [dates, form.pickup]);
  const catName = categories.find((c) => c.id === form.category)?.name || "";
  const showLitres = catName === "Fuel" || form.rateType === "per litre" || form.rateType === "tanker load";

  const validate = () => {
    const e = {};
    if (!form.category) e.category = T.errors.category;
    if (!form.fromSuburb.trim()) e.fromSuburb = T.errors.suburb;
    if (!form.fromState) e.fromState = T.errors.state;
    if (!form.toSuburb.trim()) e.toSuburb = T.errors.suburb;
    if (!form.toState) e.toState = T.errors.state;
    if (!form.pickup) e.pickup = T.errors.pickup;
    if (form.pickup && form.delivery && form.delivery < form.pickup) e.delivery = T.errors.deliveryBefore;
    if (!(parseFloat(form.rate) > 0)) e.rate = T.errors.rate;
    if (!form.weight && !form.pallets && !(showLitres && form.litres)) e.weight = T.errors.size;
    return e;
  };

  const submit = async () => {
    const e = validate();
    setErrors(e);
    setSubmitError("");
    if (Object.keys(e).length) return;
    setBusy(true);
    const res = await postLoad({
      categoryId: form.category,
      fromPlace: `${form.fromSuburb.trim()} ${form.fromState}`,
      toPlace: `${form.toSuburb.trim()} ${form.toState}`,
      pickupDate: form.pickup,
      deliveryDate: form.delivery,
      truckType: form.truck,
      weightKg: form.weight ? parseInt(form.weight, 10) : null,
      pallets: form.pallets ? parseInt(form.pallets, 10) : null,
      litres: showLitres && form.litres ? parseInt(form.litres, 10) : null,
      rate: parseFloat(form.rate),
      rateType: form.rateType,
      negotiable: form.negotiable,
      notes: form.notes,
    });
    setBusy(false);
    if (res.error) { setSubmitError(res.error); return; }
    setDone(true);
  };

  const reset = () => { setDone(false); setForm(EMPTY); setErrors({}); setFormKey((k) => k + 1); };

  return (
    <ScreenWrapper
      scroll
      edges={[]}
      key={formKey}
      header={(
        <HeaderBand>
          <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter]}>
            <View style={BaseStyle.flex}>
              <AppText variant="title" color={whiteColor}>{T.postTitle}</AppText>
              <AppText variant="body" color={whiteOpacity7} style={{ marginTop: spacings.xsmall }}>{T.postSub}</AppText>
            </View>
            <Pressable disabled={!pushed} onPress={() => navigation.goBack()} style={[BaseStyle.alignJustifyCenter, { width: wp(14), height: wp(14), borderRadius: wp(4.5), backgroundColor: whiteOpacity2 }]}>
              {pushed ? <AppIcon name="arrow-back" size={wp(7)} color={whiteColor} /> : <AppIcon family="mci" name="truck-fast-outline" size={wp(8)} color={whiteColor} />}
            </Pressable>
          </View>
        </HeaderBand>
      )}
    >
      {loadError ? <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.normal }}>{loadError}</AppText> : null}

      <View style={{ backgroundColor: whiteColor, borderRadius: spacings.large, padding: spacings.large, marginTop: OVERLAP, shadowColor: "#0F172A", shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}>
        <AppText variant="heading" style={{ marginBottom: spacings.large }}>{T.category}</AppText>
      <OptionSelect required label={T.category} value={form.category} options={catOptions} placeholder={T.categoryPlaceholder} sheetTitle={T.categorySheet} icon="pricetag-outline" onChange={set("category")} error={errors.category} />
      </View>

      <Section title={T.pickupSection} />
      <AppInput required label={T.suburb} icon="location-outline" placeholder={T.suburbPlaceholder} value={form.fromSuburb} onChangeText={set("fromSuburb")} error={errors.fromSuburb} />
      <OptionSelect required label={T.state} value={form.fromState} options={AU_STATES} placeholder={T.state} sheetTitle={T.state} onChange={set("fromState")} error={errors.fromState} />
      <OptionSelect required label={T.pickupDate} value={form.pickup} options={dates} placeholder={T.datePlaceholder} sheetTitle={T.dateSheet} icon="calendar-outline" onChange={set("pickup")} error={errors.pickup} />

      <Section title={T.deliverySection} />
      <AppInput required label={T.suburb} icon="flag-outline" placeholder={T.suburbPlaceholder} value={form.toSuburb} onChangeText={set("toSuburb")} error={errors.toSuburb} />
      <OptionSelect required label={T.state} value={form.toState} options={AU_STATES} placeholder={T.state} sheetTitle={T.state} onChange={set("toState")} error={errors.toState} />
      <OptionSelect label={T.deliveryDate} value={form.delivery} options={deliveryDates} placeholder={T.datePlaceholder} sheetTitle={T.dateSheet} icon="calendar-outline" onChange={set("delivery")} error={errors.delivery} />

      <Section title={T.sizeSection} />
      <OptionSelect label={T.truck} value={form.truck} options={TRUCK_TYPES} placeholder={T.truckPlaceholder} sheetTitle={T.truckSheet} icon="bus-outline" onChange={set("truck")} />
      <AppInput label={T.weight} icon="barbell-outline" placeholder="e.g. 18000" value={form.weight} onChangeText={(v) => set("weight")(digits(v))} keyboardType="number-pad" error={errors.weight} />
      <AppInput label={T.pallets} icon="albums-outline" placeholder="e.g. 22" value={form.pallets} onChangeText={(v) => set("pallets")(digits(v))} keyboardType="number-pad" />
      {showLitres ? <AppInput label={T.litres} icon="water-outline" placeholder="e.g. 36000" value={form.litres} onChangeText={(v) => set("litres")(digits(v))} keyboardType="number-pad" /> : null}

      <Section title={T.rateSection} />
      <AppInput required label={T.rate} icon="cash-outline" placeholder={T.ratePlaceholder} value={form.rate} onChangeText={(v) => set("rate")(money(v))} keyboardType="decimal-pad" error={errors.rate} />
      <OptionSelect required label={T.rateType} value={form.rateType} options={RATE_TYPES} placeholder={T.rateType} sheetTitle={T.rateTypeSheet} icon="pricetags-outline" onChange={set("rateType")} />
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.justifyContentSpaceBetween, { marginBottom: spacings.large }]}>
        <AppText variant="label">{T.negotiable}</AppText>
        <Switch value={form.negotiable} onValueChange={set("negotiable")} trackColor={{ false: borderColor, true: primaryColor }} thumbColor={whiteColor} ios_backgroundColor={borderColor} />
      </View>
      <AppInput label={T.notes} icon="document-text-outline" placeholder={T.notesPlaceholder} value={form.notes} onChangeText={set("notes")} multiline maxLength={500} />

      {submitError ? <AppText variant="caption" color={errorColor} style={[BaseStyle.textAlign, { marginBottom: spacings.normal }]}>{submitError}</AppText> : null}
      <AppButton title={T.submit} icon="paper-plane-outline" loading={busy} onPress={submit} style={{ marginBottom: spacings.ExtraLarge }} />

      <SuccessModal visible={done} title={T.posted} message={T.postedMsg} buttonText={T.postAnother} onPress={reset} />
    </ScreenWrapper>
  );
};

export default PostLoad;
