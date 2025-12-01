export type MessageContextMenuProps = {
  visible: boolean;
  position: { x: number; y: number };
  onEdit?: () => void;
  onDelete?: () => void;
  onClose: () => void;
  canEdit?: boolean;
}