
import { Card, CardContent, Typography, Box } from '@mui/material';

function StatsCard({ title, value, icon }) {

  return (
    <Card sx={{ minWidth: 200, boxShadow: 2 }}>
      <CardContent>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

          <Typography variant="h6">
            {title}
          </Typography>

          {icon}

        </Box>

        <Typography variant="h4" sx={{ mt: 2, fontWeight: 'bold' }}>
          {value}
        </Typography>

      </CardContent>
    </Card>
  );
}

export default StatsCard;
