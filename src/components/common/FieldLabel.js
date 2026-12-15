import React from "react";
import AppText from "./AppText";
import { spacings } from "../../constants/Fonts";
import { errorColor } from "../../constants/Color";

// Label above an input. A required field gets a red asterisk.
const FieldLabel = ({ label, required, gap = spacings.small }) =>
  label ? (
    <AppText variant="label" style={{ marginBottom: gap }}>
      {label}
      {required ? <AppText variant="label" color={errorColor}>{" *"}</AppText> : null}
    </AppText>
  ) : null;

export default FieldLabel;
