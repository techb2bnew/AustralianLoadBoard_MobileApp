import React from "react";
import { KeyboardAvoidingView, ScrollView, StatusBar, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useIsFocused } from "@react-navigation/native";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { backgroundColor } from "../../constants/Color";
import { KeyboardScrollContext, useKeyboardScroll } from "./KeyboardScroll";

// header: a HeaderBand that scrolls with the form (cards can overlap it) (it also sets the status bar)
// scroll: wraps content in a keyboard-aware ScrollView (forms)
const ScreenWrapper = ({ children, scroll, bg = backgroundColor, barStyle = "dark-content", style, edges, header }) => {
  const { scrollRef, scrollIntoView } = useKeyboardScroll();
  const focused = useIsFocused();
  return (
  <SafeAreaView edges={edges} style={[BaseStyle.flex, { backgroundColor: bg }]}>
    {focused && !header ? <StatusBar barStyle={barStyle} backgroundColor={bg} /> : null}
    {scroll ? (
      <KeyboardAvoidingView style={BaseStyle.flex} behavior="padding">
        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[header ? { flexGrow: 1 } : { padding: spacings.large + 1, flexGrow: 1 }, style]}
        >
          <KeyboardScrollContext.Provider value={scrollIntoView}>
            {header || null}
            {header ? <View style={{ padding: spacings.large + 1 }}>{children}</View> : children}
          </KeyboardScrollContext.Provider>
        </ScrollView>
      </KeyboardAvoidingView>
    ) : (
      <View style={[BaseStyle.flex, style]}>{children}</View>
    )}
  </SafeAreaView>
  );
};

export default ScreenWrapper;
