import Toast from 'react-native-toast-message';

export const ToastService = {
  success: (title: string, description?: string) => {
    Toast.show({
      type: 'success',
      text1: title,
      text2: description,
      position: 'bottom',
    });
  },
  error: (title: string, description?: string) => {
    Toast.show({
      type: 'error',
      text1: title,
      text2: description,
      position: 'bottom',
    });
  },
  info: (title: string, description?: string) => {
    Toast.show({
      type: 'info',
      text1: title,
      text2: description,
      position: 'bottom',
    });
  },
};
