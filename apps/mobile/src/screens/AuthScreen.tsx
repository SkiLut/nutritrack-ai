import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useAuthStore } from "../state/auth";
import { useT } from "../lib/i18n";

export function AuthScreen() {
  const t = useT();
  const setSession = useAuthStore((s) => s.setSession);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      mode === "login"
        ? api.login({ email, password })
        : api.register({ email, password, name }),
    onSuccess: (data) => setSession(data),
    onError: (err: any) => setError(err.message ?? "Помилка"),
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#10b981" }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, padding: 24, justifyContent: "center" }}
      >
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 24,
            padding: 24,
          }}
        >
          <Text style={{ fontSize: 24, fontWeight: "700" }}>
            {t("app.name")}
          </Text>
          <Text style={{ color: "#64748b", marginBottom: 16 }}>
            {t("app.tagline")}
          </Text>
          <View
            style={{
              flexDirection: "row",
              backgroundColor: "#f1f5f9",
              borderRadius: 12,
              padding: 4,
              marginBottom: 16,
            }}
          >
            {(["login", "register"] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => setMode(m)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 8,
                  backgroundColor: mode === m ? "white" : "transparent",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontWeight: "600" }}>
                  {m === "login" ? t("auth.login") : t("auth.register")}
                </Text>
              </Pressable>
            ))}
          </View>
          {mode === "register" && (
            <Input
              placeholder={t("auth.name")}
              value={name}
              onChangeText={setName}
            />
          )}
          <Input
            placeholder={t("auth.email")}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Input
            placeholder={t("auth.password")}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          {error && (
            <Text style={{ color: "#ef4444", fontSize: 12, marginBottom: 8 }}>
              {error}
            </Text>
          )}
          <Pressable
            onPress={() => mutation.mutate()}
            disabled={mutation.isPending}
            style={{
              backgroundColor: "#10b981",
              padding: 14,
              borderRadius: 12,
              alignItems: "center",
            }}
          >
            {mutation.isPending ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={{ color: "white", fontWeight: "600" }}>
                {mode === "login" ? t("auth.login") : t("auth.register")}
              </Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Input(props: React.ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      placeholderTextColor="#94a3b8"
      style={{
        borderWidth: 1,
        borderColor: "#e2e8f0",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 15,
        marginBottom: 10,
      }}
      {...props}
    />
  );
}
