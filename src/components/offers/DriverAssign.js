import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { AppIcon, AppText, OptionSelect } from "../common";
import { TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { assignDriver, getDrivers } from "../../services/offers";
import { whiteColor, errorColor } from "../../constants/Color";

const T = TEXT.carrier;
const CARD = { backgroundColor: whiteColor, borderRadius: spacings.large, padding: spacings.large, shadowColor: "#0F172A", shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 };

// The transport company picks which of its drivers does this job
const DriverAssign = ({ booking, onChanged }) => {
  const [drivers, setDrivers] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { getDrivers().then((r) => setDrivers(r.drivers || [])); }, []);

  const pick = async (id) => {
    const res = await assignDriver(booking.id, id);
    if (res.error) setError(res.error); else { setError(""); onChanged(); }
  };
  const options = (drivers || []).filter((d) => d.status === "verified").map((d) => ({ key: d.id, label: d.full_name }));

  return (
    <View style={[CARD, { marginTop: spacings.ExtraLarge }]}>
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginBottom: spacings.large }]}>
        <AppIcon name="person-circle-outline" size={22} />
        <AppText variant="subheading" style={{ marginLeft: spacings.normal }}>{T.assignTitle}</AppText>
      </View>
      {drivers && options.length === 0 ? (
        <AppText variant="body" muted>{T.noDriversToAssign}</AppText>
      ) : (
        <OptionSelect label={T.driverLabel} value={booking.driver_id || ""} options={options} placeholder={T.pickDriver} sheetTitle={T.pickDriver} icon="person-outline" onChange={pick} />
      )}
      {error ? <AppText variant="caption" color={errorColor}>{error}</AppText> : null}
    </View>
  );
};

export default DriverAssign;
