import { Router } from "express";
import { gitHubCallBack, googleCallBack, login, logout, refresh } from "../controller/authControllers.js";
import passport from "passport";
const authRouter = Router();
authRouter.post('/login', login);
authRouter.post('/refresh', refresh);
authRouter.post('/logout', logout);
authRouter.get('/google', passport.authenticate('google', {session: false}));
authRouter.get('/google/callback', passport.authenticate('google', {session: false, failureRedirect: '/loign'}), googleCallBack);
authRouter.get('/github', passport.authenticate('github', {session: false}));
authRouter.get('/github/callback', passport.authenticate('github', {session: false, failureRedirect: '/login'}), gitHubCallBack)
authRouter.get('/me', passport.authenticate('jwt', {session: false}), (req, res) => {
    return res.json({
        success: true,
        user: req.user
    })
} )

export {authRouter};