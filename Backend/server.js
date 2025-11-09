import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bodyParser from "body-parser";
import innovationsRoutes from './routes/innovations.js';
import './config/db.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("Frontend"));

app.use('/api/innovations', innovationsRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT} 🚀`));
