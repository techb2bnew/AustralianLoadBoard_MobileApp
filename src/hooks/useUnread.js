import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import useLive from "./useLive";
import { getUnreadCount } from "../services/notifications";

// Number of unread notifications, kept current while the screen is open
const useUnread = () => {
  const [count, setCount] = useState(0);
  const load = useCallback(async () => setCount(await getUnreadCount()), []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLive(["notifications"], load);
  return count;
};

export default useUnread;
