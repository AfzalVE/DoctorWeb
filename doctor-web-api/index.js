const express = require('express');
const cors = require('cors');
const { syncDb } = require('./models');
require('dotenv').config();

const app = express();

// Initialize database connection
syncDb().catch((err) => {
  console.error('Database sync failed:', err);
});

app.use(cors());

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/cases', require('./routes/caseRoutes'));
app.use('/api/availability', require('./routes/availabilityRoutes'));

// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Doctor Web API is running'
  });
});

// Export for Vercel
module.exports = app;

// Local development only
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}