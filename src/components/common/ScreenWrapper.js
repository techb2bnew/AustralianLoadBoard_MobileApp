import React from "react";
import { KeyboardAvoidingView, ScrollView, StatusBar, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useIsFocused } from "@react-navigation/native";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { backgroundColor } from "../../constants/Color";
import { KeyboardScrollContext, useKeyboardScroll } from "./KeyboardScroll";

// scroll: wraps content in a keyboard-aware ScrollView (forms)
const ScreenWrapper = ({ children, scroll, bg = backgroundColor, barStyle = "dark-content", style, edges }) => {
  const { scrollRef, scrollIntoView } = useKeyboardScroll();
  const focused = useIsFocused();
  return (
  <SafeAreaView edges={edges} style={[BaseStyle.flex, { backgroundColor: bg }]}>
    {focused ? <StatusBar barStyle={barStyle} backgroundColor={bg} /> : null}
    {scroll ? (
      <KeyboardAvoidingView style={BaseStyle.flex} behavior="padding">
        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[{ padding: spacings.ExtraLarge, flexGrow: 1 }, style]}
        >
          <KeyboardScrollContext.Provider value={scrollIntoView}>{children}</KeyboardScrollContext.Provider>
        </ScrollView>
      </KeyboardAvoidingView>
    ) : (
      <View style={[BaseStyle.flex, style]}>{children}</View>
    )}
  </SafeAreaView>
  );
};

export default ScreenWrapper;
