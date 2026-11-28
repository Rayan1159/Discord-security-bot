import express, { Express } from 'express';
import { Server } from 'http';
import path from 'path';
import 'dotenv/config';

import cors, { CorsOptions } from 'cors';

import { verifyRouter } from './routes/verify';

export const app: Express = express();

app.set('view engine', 'ejs')
app.set('views', path.resolve('views'))

const trustProxy = process.env.TRUST_PROXY;
if (trustProxy) {
    app.set('trust proxy', (trustProxy === "true") ? true : trustProxy)
}

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.resolve('public')))

const corsOptions: CorsOptions = {
    origin: [
        String(process.env.BASE_URL)
    ],
    methods: [
        "GET",  "POST"
    ],
    credentials: true
}

app.use(cors(corsOptions));

app.use(verifyRouter)

export default function startWebServer(): Promise<Server> {
    const port = Number(process.env.EXPRESS_PORT) || 3000;

    return new Promise((resolve, reject) => {
        const server = app.listen(port);

        server.once('listening', () => {
            console.log(`Server running on port ${port}`);
            resolve(server);
        });

        server.once('error', (error) => {
            reject(error);
        });
    });
}