import { Strategy as GitHubOAuthStrategy } from "passport-github2";
import { UserModel } from "../models/user.js";
export const GitHubStrategy = new GitHubOAuthStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: process.env.GITHUB_CALLBACK_URL,
    scope: ['user:email'],
}, async (accessToken, refreshToken, profile, done) => {
    try {

        let user = await UserModel.findOne({githubId: profile.id});
        if(user) {
            return done(null, user);
        };
    
        const email = profile.emails?.[0]?.value;
        if(email) {
            user = await UserModel.findOne({email});
            if(user) {
                user.githubId = profile.id;
                if (!user.avatar) user.avatar = profile.photos?.[0]?.value;
                await user.save({ validateBeforeSave: false });
                return done(null, user);
            }
        };
    
        user = await UserModel.create({
            githubId: profile.id,
            firstName: profile.name?.givenName || profile.displayName,
            lastName: profile.name?.familyName || '',
            dateOfBirth: new Date('2000-01-01'), 
            email,
            avatar: profile.photos?.[0]?.value,
        });
        done(null, user);
    } catch(err) {
        done(err, null)
    }
});
