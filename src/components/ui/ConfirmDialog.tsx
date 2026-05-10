import { Modal, View, Text } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';
import { AppButton } from './AppButton';

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View className="flex-1 bg-black/50 items-center justify-center p-4">
        <View className="bg-white rounded-xl max-w-md w-full p-6">
          <View className="flex flex-row items-center gap-3 mb-4">
            <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center">
              <AlertTriangle color="#DC2626" size={24} />
            </View>
            <View>
              <Text className="text-xl font-bold text-red-600">{title}</Text>
            </View>
          </View>

          <Text className="text-gray-700 mb-6">{message}</Text>

          <View className="flex flex-row gap-3">
            <AppButton
              variant="secondary"
              title={cancelText}
              onPress={onCancel}
              className="flex-1"
            />
            <AppButton
              variant="danger"
              title={confirmText}
              onPress={onConfirm}
              className="flex-1"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
