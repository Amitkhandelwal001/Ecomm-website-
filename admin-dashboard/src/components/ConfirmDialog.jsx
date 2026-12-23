import Overlay from './Overlay';
import Icon from './Icon';
import { Button } from './ui';

function ConfirmDialog({ title, body, ok = 'Confirm', cancel = 'Cancel', danger, tone, icon, onConfirm, onCancel, onClose }) {
  const dismiss = () => { onCancel?.(); onClose?.(); };
  return (
    <Overlay className="dialog" role="alertdialog" labelledBy="dlg-title" onClose={dismiss}>
      <div className="dialog-h">
        <span className={`dicon ${tone || (danger ? 'error' : 'info')}`}>
          <Icon name={icon || (danger ? 'trash' : 'info')} />
        </span>
        <h2 className="t-h5" id="dlg-title">{title}</h2>
      </div>
      <div className="dialog-b">{body}</div>
      <div className="dialog-f">
        <Button variant="outlined" data-autofocus onClick={dismiss}>{cancel}</Button>
        <Button color={danger ? 'error' : 'primary'} onClick={() => { onClose?.(); onConfirm(); }}>{ok}</Button>
      </div>
    </Overlay>
  );
}

export default ConfirmDialog;
