import { Button, Empty } from '../components/ui';

function NotFound() {
  return (
    <Empty icon="alert" tone="error" title="Page not found" action={<Button to="/">Back to overview</Button>}>
      This page doesn’t exist or was moved.
    </Empty>
  );
}

export default NotFound;
