import { Injectable, Type } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { defaultModalOptions, rightModalOptions } from './dialog.config';
import { DialogComponent } from '../dialog/dialog.component';
import { NgDialogAnimationService } from 'ng-dialog-animation';

@Injectable({
  providedIn: 'root',
})
export class DialogService {
  constructor(private _dialog: NgDialogAnimationService) {}

  openDialog(
    injectedComponent: Type<any> | null,
    type: 'default' | 'right' = 'default',
    data: any = null,
    options?: MatDialogConfig
  ) {
    let dialogOptions: MatDialogConfig;

    switch (type) {
      case 'default':
        dialogOptions = { ...defaultModalOptions };
        break;
      case 'right':
        dialogOptions = { ...rightModalOptions };
        break;
    }

    dialogOptions.data = {
      type,
      ...data,
    };

    if (options) {
      dialogOptions = {
        ...dialogOptions,
        ...options,
      };
    }

    return this._dialog.open(
      injectedComponent || DialogComponent,
      dialogOptions
    );
  }
}
