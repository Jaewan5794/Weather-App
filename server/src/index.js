import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import weatherRouter from './routes/weather.js';
import forecastRouter from './routes/forecast.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.use('/api/weather', weatherRouter);
app.use('/api/forecast', forecastRouter);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
