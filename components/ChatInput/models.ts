export type ChatInputProps = {
  onSend: (text: string) => void;
  onImagePick: () => void;
  initialText?: string;
  isEditing: boolean;
  onCancelEdit: () => void;
}
