
import { Card, CardContent, Typography } from '@mui/material';

function WelcomeCard() {
  return (
    <Card sx={{ maxWidth: 400, m: 3 }}>
      <CardContent>
        <Typography variant="h5">
          Welcome to Admin Dashboard!
        </Typography>

        <Typography variant="body2" color="text.secondary">
          Your React development journey starts here.
        </Typography>
      </CardContent>
    </Card>
  );
}

export default WelcomeCard;
