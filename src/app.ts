import express from 'express';
import bodyParser from 'body-parser';
import helmet from 'helmet';
import morgan from 'morgan';
import mylistRoutes from './routes/mylist';

const app = express();
app.use(helmet());
app.use(bodyParser.json());
app.use(morgan('tiny'));

app.use('/mylist', mylistRoutes);

app.get('/', (req, res) => res.send({ ok: true }));

export default app;
