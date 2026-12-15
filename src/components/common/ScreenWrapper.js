import React from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StatusBar, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { backgroundColor } from "../../constants/Color";

// scroll: wraps content in a keyboard-aware ScrollView (forms)
const ScreenWrapper = ({ children, scroll, bg = backgroundColor, barStyle = "dark-content", style }) => (
  <SafeAreaView style={[BaseStyle.flex, { backgroundColor: bg }]}>
    <StatusBar barStyle={barStyle} backgroundColor={bg} />
    {scroll ? (
      <KeyboardAvoidingView style={BaseStyle.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[{ padding: spacings.ExtraLarge, flexGrow: 1 }, style]}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    ) : (
      <View style={[BaseStyle.flex, style]}>{children}</View>
    )}
  </SafeAreaView>
);

export default ScreenWrapper;
