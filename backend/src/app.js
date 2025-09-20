import express from 'express';
import session from 'express-session';
import passport from 'passport';
import cors from 'cors';
import userAuthrouter from './routes/userAuth/userAuth.routes.js';

const app = express();


const corsOption = {
    origin: ["http://localhost:3000"],
    credentials: true
}




app.use(cors(corsOption))
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));
app.use(session(
    {
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 60000 * 60
        }
    }
))


app.use(passport.initialize())
app.use(passport.session())



app.use('/api/auth',userAuthrouter)



export default app;
