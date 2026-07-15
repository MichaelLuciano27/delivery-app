import "dotenv/config";
import express, {Request, Response} from "express";
import cors from "cors";
import authRouter from "./routes/authRoutes.js";
import productRouter from "./routes/productRoutes.js";
import uploadRouter from "./routes/uploadRoutes.js";
import orderRouter from "./routes/orderRoutes.js";

import {serve} from 'inngest/express';
import {inngest, functions} from './inngest/index.js'

const app = express();

// middleware
app.use(cors())
app.use(express.json())

const port = process.env.PORT || 3000

app.get('/', (req: Request, res: Response) =>{
    res.send('Server is Live!');


})
app.use('/api/auth', authRouter);
app.use('/api/products', productRouter);
app.use('/api/upload', uploadRouter)
app.use('/api/order',orderRouter )
app.use('/api/inngest', serve({client: inngest, functions}))



// Error handling middleware
app.use((error: any, req: Request, res: Response, next: Function) => {
    console.error(error);
    res.status(500).send({message: error.message});
});


app.listen(port, ()=>{
    console.log(`Server is running at http://localhost:${port}`)
});
