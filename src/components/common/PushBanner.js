import React, { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import { onForegroundPush, openFromPush } from "../../services/push";
import { spacings } from "../../constants/Fonts";
import { BaseStyle } from "../../constants/Style";
import { whiteColor, primaryColor, primarySoftColor, borderColor } from "../../constants/Color";

const SHOW_MS = 4500;

// Banner at the top when a push arrives while the app is open. Tap it to open the load.
const PushBanner = () => {
  const insets = useSafeAreaInsets();
  const [msg, setMsg] = useState(null);
  const y = useRef(new Animated.Value(-200)).current;
  const timer = useRef(null);

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    Animated.timing(y, { toValue: -200, duration: 200, useNativeDriver: true }).start(() => setMsg(null));
  }, [y]);

  useEffect(() => onForegroundPush((m) => {
    clearTimeout(timer.current);
    setMsg(m);
    y.setValue(-200);
    Animated.spring(y, { toValue: 0, useNativeDriver: true, bounciness: 6 }).start();
    timer.current = setTimeout(hide, SHOW_MS);
  }), [hide, y]);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (!msg) return null;
  const n = msg.notification || {};
  return (
    <Animated.View pointerEvents="box-none" style={[styles.wrap, { top: insets.top + spacings.xsmall, transform: [{ translateY: y }] }]}>
      <Pressable onPress={() => { hide(); openFromPush(msg); }} style={[styles.card, BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter]}>
        <View style={[styles.icon, BaseStyle.alignJustifyCenter]}>
          <AppIcon name="notifications" size={20} color={primaryColor} />
        </View>
        <View style={BaseStyle.flex}>
          <AppText variant="label" numberOfLines={1}>{n.title}</AppText>
          <AppText variant="caption" muted numberOfLines={2}>{n.body}</AppText>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = {
  wrap: { position: "absolute", left: spacings.large, right: spacings.large, zIndex: 100, elevation: 20 },
  card: {
    backgroundColor: whiteColor, borderRadius: 16, padding: spacings.normal, borderWidth: 1, borderColor,
    shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 8,
  },
  icon: { width: 38, height: 38, borderRadius: 19, backgroundColor: primarySoftColor, marginRight: spacings.normal },
};

export default PushBanner;
