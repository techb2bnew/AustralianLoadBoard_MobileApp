import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, View } from "react-native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import ConfirmDialog from "./ConfirmDialog";
import ImageViewer from "./ImageViewer";
import { TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { prettyDate } from "../../services/loads";
import { getDocsState, getDocumentUrl, pickImage, uploadDocument } from "../../services/documents";
import {
  primaryColor, primarySoftColor, whiteColor, borderColor, successColor, successSoftColor,
  warningColor, warningSoftColor, errorColor, errorSoftColor, mediumGrayColor, lightGrayColor,
} from "../../constants/Color";

const T = TEXT.docs;
const LOOK = {
  missing: { icon: "cloud-upload-outline", bg: lightGrayColor, color: mediumGrayColor },
  pending: { icon: "time-outline", bg: warningSoftColor, color: warningColor },
  verified: { icon: "checkmark", bg: successSoftColor, color: successColor },
  rejected: { icon: "alert-circle-outline", bg: errorSoftColor, color: errorColor },
};

const Chip = ({ label, onPress, strong }) => (
  <Pressable onPress={onPress} style={{ backgroundColor: strong ? primaryColor : primarySoftColor, borderRadius: spacings.large, paddingHorizontal: spacings.large, paddingVertical: spacings.normal, marginLeft: spacings.normal }}>
    <AppText variant="label" color={strong ? whiteColor : primaryColor}>{label}</AppText>
  </Pressable>
);

// The required documents of the signed-in person: status, view the last upload, upload or update.
// allowUpdate: also let them replace a document that is waiting or verified (used from the profile).
const DocRows = ({ allowUpdate, onData }) => {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [busyKind, setBusyKind] = useState("");
  const [rowError, setRowError] = useState("");
  const [confirmItem, setConfirmItem] = useState(null);
  const [viewer, setViewer] = useState({ open: false, title: "", uri: "", error: "" });

  const load = useCallback(async () => {
    const res = await getDocsState();
    if (res.error) { setLoadError(res.error); return; }
    setLoadError("");
    setData(res);
    if (onData) onData(res);
  }, [onData]);
  useEffect(() => { load(); }, [load]);

  const choose = (item) => {
    const run = async (source) => {
      setRowError("");
      const picked = await pickImage(source);
      if (picked.cancelled) return;
      if (picked.error) { setRowError(picked.error); return; }
      setBusyKind(item.kind);
      const res = await uploadDocument(data.profile.id, item.kind, picked.asset);
      setBusyKind("");
      if (res.error) setRowError(res.error); else load();
    };
    Alert.alert(item.label, T.pickTitle, [
      { text: T.camera, onPress: () => run("camera") },
      { text: T.gallery, onPress: () => run("gallery") },
      { text: T.cancel, style: "cancel" },
    ]);
  };

  const start = (item) => (item.state === "missing" || item.state === "rejected" ? choose(item) : setConfirmItem(item));

  const view = async (item) => {
    setViewer({ open: true, title: item.label, uri: "", error: "" });
    const res = await getDocumentUrl(item.path);
    setViewer({ open: true, title: item.label, uri: res.url || "", error: res.error || "" });
  };

  if (!data) {
    return loadError ? <AppText variant="body" color={errorColor}>{loadError}</AppText> : <ActivityIndicator color={primaryColor} style={{ marginVertical: spacings.ExtraLarge }} />;
  }

  return (
    <View>
      {data.total === 0 ? <AppText variant="body" muted>{T.none}</AppText> : null}
      {data.items.map((item) => {
        const look = LOOK[item.state];
        const canChange = item.canUpload || (allowUpdate && item.state !== "missing");
        const up = item.state === "missing" ? T.upload : item.state === "rejected" ? T.replace : T.update;
        return (
          <View key={item.kind} style={[BaseStyle.borderRadius10, BaseStyle.borderWidth1, { backgroundColor: whiteColor, borderColor, padding: spacings.large, marginBottom: spacings.normalx }]}>
            <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter]}>
              <View style={[BaseStyle.alignJustifyCenter, { width: wp(11), height: wp(11), borderRadius: wp(5.5), backgroundColor: look.bg }]}>
                <AppIcon name={look.icon} size={wp(5.5)} color={look.color} />
              </View>
              <View style={[BaseStyle.flex, { marginLeft: spacings.large }]}>
                <AppText variant="subheading">{item.label}</AppText>
                <AppText variant="caption" color={look.color} style={{ marginTop: spacings.xxsmall }}>{T.states[item.state]}</AppText>
                {item.uploadedAt ? <AppText variant="caption" muted>{T.uploadedOn(prettyDate(item.uploadedAt.slice(0, 10)))}</AppText> : null}
              </View>
            </View>
            {item.path || canChange ? (
              <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { justifyContent: "flex-end", marginTop: spacings.large }]}>
                {busyKind === item.kind ? <ActivityIndicator color={primaryColor} /> : (
                  <>
                    {item.path ? <Chip label={T.view} onPress={() => view(item)} /> : null}
                    {canChange ? <Chip label={up} onPress={() => start(item)} strong={item.state === "missing" || item.state === "rejected"} /> : null}
                  </>
                )}
              </View>
            ) : null}
          </View>
        );
      })}
      {rowError ? <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.small }}>{rowError}</AppText> : null}

      <ConfirmDialog
        visible={!!confirmItem}
        title={T.updateTitle}
        message={T.updateMsg}
        confirmText={T.updateYes}
        cancelText={T.cancel}
        icon="cloud-upload-outline"
        onConfirm={() => { const it = confirmItem; setConfirmItem(null); choose(it); }}
        onCancel={() => setConfirmItem(null)}
      />
      <ImageViewer visible={viewer.open} title={viewer.title} uri={viewer.uri} error={viewer.error} onClose={() => setViewer({ open: false, title: "", uri: "", error: "" })} />
    </View>
  );
};

export default DocRows;
