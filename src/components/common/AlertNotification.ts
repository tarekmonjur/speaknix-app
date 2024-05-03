import {
  ALERT_TYPE,
  Dialog,
  IConfigDialog,
  IConfigToast,
  Toast,
} from 'react-native-alert-notification';
export { ALERT_TYPE as AlertType } from 'react-native-alert-notification';

export enum AlertVarient {
  DIALOG = 'dialog',
  TOAST = 'toast',
}

type IProps = {
  dialogConfig?: Pick<IConfigDialog, 'closeOnOverlayTap' | 'autoClose'>;
  toastConfig?: Pick<IConfigToast, 'autoClose' | 'titleStyle' | 'textBodyStyle'>;
  theme?: 'light' | 'dark';
  colors?: [IColors, IColors] /** ['light_colors' , 'dark_colors'] */;
};

type IColors = {
  label: string;
  card: string;
  overlay: string;
  success: string;
  danger: string;
  warning: string;
};

type IConfig = {
  type: ALERT_TYPE;
  title?: string;
  textBody?: string;
  button?: string;
  autoClose?: number | boolean;
  closeOnOverlayTap?: boolean;
  onPress?: () => void;
  onPressButton?: () => void;
  onShow?: () => void;
  onHide?: () => void;
};

interface IAlertNotification extends IConfig {
  variant?: AlertVarient;
}

export function AlertNotification({
  title,
  textBody,
  variant,
  type,
  button,
  onPress,
  onShow,
  autoClose = true,
}: IAlertNotification) {
  switch (variant) {
    case AlertVarient.DIALOG:
      Dialog.show({
        type: type ?? ALERT_TYPE.SUCCESS,
        title,
        textBody,
        button,
        onPressButton: () => {
          if (button && button.toLocaleLowerCase() === 'close') {
            Dialog.hide();
          }
          if (onPress) {
            onPress();
          }
        },
        onHide: onPress,
        autoClose,
        onShow,
      });
      break;
    case AlertVarient.TOAST:
      Toast.show({
        type: type ?? ALERT_TYPE.SUCCESS,
        title,
        textBody,
        onPress: () => {
          if (button && button.toLocaleLowerCase() === 'close') {
            Dialog.hide();
          }
          if (onPress) {
            onPress();
          }
        },
        onHide: onPress,
        autoClose,
      });
      break;
    default:
      Toast.show({
        type: type ?? ALERT_TYPE.SUCCESS,
        title,
        textBody,
        onPress: () => {
          if (button && button.toLocaleLowerCase() === 'close') {
            Dialog.hide();
          }
          if (onPress) {
            onPress();
          }
        },
        onHide: onPress,
        autoClose,
      });
      break;
  }
}
