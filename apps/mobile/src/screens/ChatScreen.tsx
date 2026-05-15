import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useT } from "../lib/i18n";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function ChatScreen() {
  const t = useT();
  const scrollRef = useRef<ScrollView>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Привіт! Запитайте про калорії, БЖУ, корисні поради — я допоможу.",
    },
  ]);
  const [input, setInput] = useState("");

  const send = useMutation({
    mutationFn: (history: Message[]) => api.chat(history),
    onSuccess: (res) => {
      setMessages((m) => [...m, { role: "assistant", content: res.reply }]);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
    },
  });

  const submit = () => {
    if (!input.trim()) return;
    const next = [...messages, { role: "user" as const, content: input }];
    setMessages(next);
    setInput("");
    send.mutate(next);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={{ padding: 16 }}
        >
          {messages.map((m, i) => (
            <View
              key={i}
              style={{
                alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                maxWidth: "85%",
                backgroundColor: m.role === "user" ? "#10b981" : "#e2e8f0",
                paddingHorizontal: 12,
                paddingVertical: 10,
                borderRadius: 16,
                marginBottom: 8,
              }}
            >
              <Text style={{ color: m.role === "user" ? "white" : "#0f172a" }}>
                {m.content}
              </Text>
            </View>
          ))}
        </ScrollView>
        <View
          style={{
            flexDirection: "row",
            padding: 12,
            gap: 8,
            backgroundColor: "white",
          }}
        >
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={t("chat.placeholder")}
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: "#e2e8f0",
              borderRadius: 12,
              paddingHorizontal: 12,
              paddingVertical: 10,
            }}
          />
          <Pressable
            onPress={submit}
            style={{
              paddingHorizontal: 16,
              backgroundColor: "#10b981",
              borderRadius: 12,
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "white", fontWeight: "700" }}>↑</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
