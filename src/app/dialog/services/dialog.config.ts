import { MatDialogConfig } from 'ng-dialog-animation';

export const defaultModalOptions: MatDialogConfig = {
  width: '690px',
  panelClass: ['dialog', 'dialog-center'],
};

export const rightModalOptions: MatDialogConfig = {
  width: '610px',
  height: '100%',
  animation: {
    incomingOptions: {
      keyframes: [
        { transform: 'translateX(100%)' },
        { transform: 'translateX(0)' },
      ],
      keyframeAnimationOptions: { easing: 'ease-in-out', duration: 500 },
    },
    outgoingOptions: {
      keyframes: [
        { transform: 'translateX(0)' },
        { transform: 'translateX(100%)' },
      ],
      keyframeAnimationOptions: { easing: 'ease-in-out', duration: 500 },
    },
  },
  position: { right: '0px' },
  panelClass: ['dialog', 'dialog-right'],
};
