import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { errorHandler } from './middlewares/errorHandler';

// Import Routes
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import recordRoutes from './routes/recordRoutes';
import dashboardRoutes from './routes/dashboardRoutes';

const app = express();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

// Middlewares
app.use(helmet({ contentSecurityPolicy: false })); // temporarily disable CSP for CDN usage in demo
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.static('public')); // Serve the frontend demo
app.use('/api', limiter); // Apply rate limiting to all /api routes

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'API is running successfully.' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Error Handling Middleware (must be at the end)
app.use(errorHandler);

export default app;
