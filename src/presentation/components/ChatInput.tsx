import { useCallback, useState } from "react";
import { ThemedView } from "./ThemedView";
import { Platform, Pressable, StyleSheet, TextInput } from "react-native";
import { IconSymbol } from "./ui/IconSymbol";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface ChatInputProps {
  onSend: (text: string) => void;
}

export const ChatInput = ({ onSend }: ChatInputProps) => {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState("");

  const handleSubmit = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText("");
  }, [text, onSend]);

  return (
    <ThemedView
      style={[
        styles.inputContainer,
        Platform.OS === "ios" && { paddingBottom: insets.bottom },
      ]}
    >
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={setText}
        placeholder="Type a message..."
        multiline
        maxLength={1000}
        returnKeyType="send"
        blurOnSubmit={false}
        onSubmitEditing={handleSubmit}
      />
      <Pressable
        style={[styles.sendButton, !text.trim() && styles.disabledButton]}
        onPress={handleSubmit}
        disabled={!text.trim()}
      >
        <IconSymbol name="arrow.up.circle.fill" size={32} color="#007AFF" />
      </Pressable>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: "row",
    padding: 10,
    alignItems: "flex-end",
    borderTopWidth: 1,
    borderTopColor: "#E1E1E1",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E1E1E1",
    borderRadius: 20,
    padding: 10,
    maxHeight: 100,
    backgroundColor: "#F9F9F9",
  },
  sendButton: {
    marginLeft: 10,
    marginBottom: 5,
  },
  disabledButton: {
    opacity: 0.5,
  },
});
