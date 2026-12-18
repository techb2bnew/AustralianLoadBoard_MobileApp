import { PermissionsAndroid, Platform } from "react-native";
import {
  AuthorizationStatus, getInitialNotification, getMessaging, getToken, onMessage, onNotificationOpenedApp, onTokenRefresh, requestPermission,
} from "@react-native-firebase/messaging";
import { supabase } from "../supabase/client";
import { ROUTES } from "../constants/constant";
import { navigationRef } from "../navigations/navigationRef";
import { targetFor } from "./notifications";

// Push notifications through Firebase (FCM). Everything here is wrapped so the app still works
// when Firebase is not set up yet (google-services.json / GoogleService-Info.plist missing).

const TAB_ROUTES = [ROUTES.SENDER_TABS, ROUTES.BROKER_TABS, ROUTES.CARRIER_TABS, ROUTES.DRIVER_TABS];

const askPermission = async () => {
  if (Platform.OS === "android") {
    if (Platform.Version < 33) return true;
    const r = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    return r === PermissionsAndroid.RESULTS.GRANTED;
  }
  const s = await requestPermission(getMessaging());
  return s === AuthorizationStatus.AUTHORIZED || s === AuthorizationStatus.PROVISIONAL;
};

// Save this phone's token for the signed-in person so the server can push to it.
export const registerDevice = async () => {
  try {
    const { data } = await supabase.auth.getSession();
    if (!data?.session) return;
    const ok = await askPermission();
    if (__DEV__) console.log("[push] permission:", ok);
    if (!ok) return;
    const token = await getToken(getMessaging());
    if (__DEV__) console.log("[push] FCM token:", token);
    if (!token) return;
    const { error } = await supabase.rpc("register_device", { p_token: token, p_platform: Platform.OS });
    if (__DEV__) console.log("[push] saved to Supabase:", error ? `FAILED ${error.message}` : "ok");
  } catch (e) {
    // Firebase not set up or offline: push just stays off.
    if (__DEV__) console.log("[push] error:", e?.message);
  }
};

// Called before sign out so a signed-out phone stops getting someone's notifications.
export const forgetDevice = async () => {
  try {
    const token = await getToken(getMessaging());
    if (token) await supabase.rpc("unregister_device", { p_token: token });
  } catch (e) {
    // nothing to remove
  }
};

const myRole = async () => {
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user) return null;
  const { data } = await supabase.from("profiles").select("role").eq("user_id", u.user.id).maybeSingle();
  return data?.role || null;
};

// Tapping a push opens the load it is about (the same place the bell list opens).
export const openFromPush = async (msg) => {
  const d = msg?.data || {};
  const role = await myRole();
  if (!role) return;
  const target = targetFor({ kind: d.kind, data: { load_id: d.load_id } }, role);
  if (!target) return;
  // Wait for the app to finish starting (splash -> home) before moving.
  for (let i = 0; i < 40; i += 1) {
    if (navigationRef.isReady() && TAB_ROUTES.includes(navigationRef.getCurrentRoute()?.name)) {
      navigationRef.navigate(ROUTES.LOAD_DETAIL, target);
      return;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
};

// Start once from App: register after sign in, keep the token fresh, handle taps.
export const initPush = () => {
  const subs = [];
  try {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "INITIAL_SESSION") setTimeout(registerDevice, 0); // never call Supabase inside this callback directly
    });
    subs.push(() => data.subscription.unsubscribe());
    subs.push(onTokenRefresh(getMessaging(), () => registerDevice()));
    subs.push(onNotificationOpenedApp(getMessaging(), (m) => openFromPush(m)));
    getInitialNotification(getMessaging()).then((m) => { if (m) openFromPush(m); }).catch(() => {});
  } catch (e) {
    // Firebase not set up yet
  }
  return () => subs.forEach((u) => { try { u(); } catch (e) { /* ignore */ } });
};

// A push that arrives while the app is open: the phone shows nothing, so the app shows its own banner.
export const onForegroundPush = (cb) => {
  try {
    return onMessage(getMessaging(), (m) => {
      if (__DEV__) console.log("[push] foreground message:", m?.notification?.title);
      cb(m);
    });
  } catch (e) {
    return () => {}; // Firebase not set up yet
  }
};
