import Icon from './Icon';
import { IconButton } from './ui';

const ICONS = { error: 'alertC', info: 'info', success: 'checkC' };

function Snackbar({ message, kind, onClose }) {
  return (
    <div className={`snack ${kind}`} role="status" aria-live="polite">
      <Icon name={ICONS[kind]} className="lead" />
      <span className="f1">{message}</span>
      <IconButton icon="x" label="Dismiss" className="sm" tip={false} style={{ color: 'inherit' }} onClick={onClose} />
    </div>
  );
}

export default Snackbar;
