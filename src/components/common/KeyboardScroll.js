import { createContext, useCallback, useContext, useRef } from "react";
import { heightPercentageToDP as hp } from "../../utils";

// Lets an input scroll itself above the keyboard. The screen (ScreenWrapper / AuthLayout) owns the ScrollView
// and shares scrollIntoView through this context; AppInput calls it when it gets focus.
export const KeyboardScrollContext = createContext(null);
export const useScrollIntoView = () => useContext(KeyboardScrollContext);

export const useKeyboardScroll = () => {
  const scrollRef = useRef(null);
  const scrollIntoView = useCallback((node) => {
    // wait for the keyboard to finish opening, then bring the field to the upper part of the screen
    setTimeout(() => {
      const sv = scrollRef.current;
      const inner = sv && sv.getInnerViewRef ? sv.getInnerViewRef() : null;
      if (!sv || !inner || !node) return;
      node.measureLayout(inner, (_x, y) => sv.scrollTo({ y: Math.max(y - hp(14), 0), animated: true }), () => {});
    }, 300);
  }, []);
  return { scrollRef, scrollIntoView };
};
