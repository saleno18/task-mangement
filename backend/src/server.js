require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/tasksRoutes');
const profileRoutes = require('./routes/profileRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// CORS - allow frontend origin
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/profile', profileRoutes);

// health
app.get('/', (req, res) => res.send({ message: 'MERN Tasks API' }));

app.use((err, req, res, next) => {
  console.error(err.stack || err);
  res.status(500).json({ message: 'Server Error', error: err.message || err });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
