import React, { useEffect, useState } from "react";
import { Image, View } from "react-native";
import AppText from "./AppText";
import { BaseStyle } from "../../constants/Style";
import { getAvatarUrl } from "../../services/avatar";
import { primaryColor, whiteColor } from "../../constants/Color";

const initialsOf = (name = "") => name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

// Profile photo, or the initials when there is none. `path` is profiles.avatar_path.
const Avatar = ({ path, name, size, radius, variant = "title", borderStyle }) => {
  const [uri, setUri] = useState("");
  useEffect(() => {
    let live = true;
    setUri("");
    if (path) getAvatarUrl(path).then((u) => { if (live) setUri(u); });
    return () => { live = false; };
  }, [path]);
  return (
    <View style={[BaseStyle.alignJustifyCenter, BaseStyle.overflowHidden, { width: size, height: size, borderRadius: radius, backgroundColor: whiteColor }, borderStyle]}>
      {uri ? <Image source={{ uri }} style={{ width: size, height: size }} resizeMode="cover" /> : <AppText variant={variant} color={primaryColor}>{initialsOf(name)}</AppText>}
    </View>
  );
};

export default Avatar;
