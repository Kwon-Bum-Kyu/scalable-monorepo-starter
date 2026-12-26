import { useEffect, useState } from "react";
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import { API_URL, checkApi } from "./checkApi";
import { colors, fontWeight, radius, text } from "./theme";

const STATUS_LABEL = {
  checking: "확인 중",
  connected: "연결됨",
  failed: "연결 실패",
};
const FAILURE_HELP = [
  "API 서버가 실행 중인지 확인하세요.",
  "실제 기기에서는 localhost 대신 PC의 LAN 주소를 쓰고, PC와 같은 Wi-Fi에 연결하세요.",
  "Android 에뮬레이터에서는 http://10.0.2.2:4000을 쓰세요.",
  "주소는 apps/mobile/.env의 EXPO_PUBLIC_API_URL에서 바꿀 수 있습니다.",
].join("\n");

export default function App() {
  const [status, setStatus] = useState<keyof typeof STATUS_LABEL>("checking");

  useEffect(() => {
    if (status !== "checking") return;
    checkApi().then((ok) => {
      const result = ok ? "connected" : "failed";
      setStatus(result);
      // Android는 live region이 읽고, iOS는 live region이 없어 직접 알린다.
      if (Platform.OS === "ios") {
        AccessibilityInfo.announceForAccessibility(STATUS_LABEL[result]);
      }
    });
  }, [status]);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text accessibilityRole="header" style={styles.title}>
            API 상태
          </Text>
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.status, status === "failed" && styles.statusFailed]}
          >
            {STATUS_LABEL[status]}
          </Text>
          <Text style={styles.address}>접속 주소: {API_URL}</Text>
          {status === "failed" && (
            <Text style={styles.help}>{FAILURE_HELP}</Text>
          )}
          <Pressable
            accessibilityRole="button"
            disabled={status === "checking"}
            onPress={() => setStatus("checking")}
            style={[
              styles.button,
              status === "checking" && styles.buttonDisabled,
            ]}
          >
            <Text style={styles.buttonText}>다시 확인</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 16 },
  title: {
    ...text["2xl"],
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
  },
  status: {
    ...text.base,
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
  },
  statusFailed: { color: colors.destructive },
  address: { ...text.base, color: colors["muted-foreground"] },
  help: { ...text.base, color: colors.foreground },
  button: {
    minHeight: 48,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: {
    ...text.base,
    fontWeight: fontWeight.medium,
    color: colors["primary-foreground"],
  },
});
