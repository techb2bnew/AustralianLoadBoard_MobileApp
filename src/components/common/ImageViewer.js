import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "../../utils";
import { whiteColor, whiteOpacity2, errorColor } from "../../constants/Color";

// Full screen picture viewer. `source` is a uri string, or null while it is being fetched.
const ImageViewer = ({ visible, title, uri, error, onClose }) => {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  useEffect(() => { if (visible) setLoading(true); }, [visible, uri]);
  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={[BaseStyle.flex, { backgroundColor: "#000" }]}>
        <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { paddingTop: insets.top + spacings.normal, paddingHorizontal: spacings.ExtraLarge, paddingBottom: spacings.normal }]}>
          <AppText variant="subheading" color={whiteColor} style={BaseStyle.flex} numberOfLines={1}>{title}</AppText>
          <Pressable onPress={onClose} hitSlop={10} style={[BaseStyle.alignJustifyCenter, { width: wp(10), height: wp(10), borderRadius: wp(5), backgroundColor: whiteOpacity2 }]}>
            <AppIcon name="close" size={22} color={whiteColor} />
          </Pressable>
        </View>
        <View style={[BaseStyle.flex, BaseStyle.alignJustifyCenter]}>
          {error ? <AppText variant="body" color={errorColor}>{error}</AppText> : null}
          {uri ? <Image source={{ uri }} resizeMode="contain" onLoadEnd={() => setLoading(false)} style={{ width: wp(100), height: hp(80) }} /> : null}
          {(!uri && !error) || (uri && loading) ? <ActivityIndicator color={whiteColor} style={BaseStyle.positionAbsolute} /> : null}
        </View>
      </View>
    </Modal>
  );
};

export default ImageViewer;
