import { Strategy as GoogleOAuthStrategy } from 'passport-google-oauth20';
import { UserModel } from '../models/user.js';

export const GoogleStrategy = new GoogleOAuthStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL,
    scope: ['profile', 'email']
}, async (accessToken, refreshToken, profile, done) => {
    try {
        let user = await UserModel.findOne({ googleId: profile.id });
        if (user) return done(null, user);

        const email = profile.emails?.[0]?.value;
        if (email) {
            user = await UserModel.findOne({ email });
            if (user) {
                user.googleId = profile.id;
                if (!user.avatar) user.avatar = profile.photos?.[0]?.value;
                await user.save({ validateBeforeSave: false });
                return done(null, user);
            }
        }

        user = await UserModel.create({
            googleId: profile.id,
            firstName: profile.name?.givenName || profile.displayName,
            lastName: profile.name?.familyName || '',
            dateOfBirth: new Date('2000-01-01'), 
            email,
            avatar: profile.photos?.[0]?.value,
        });

        return done(null, user);

    } catch (err) {
        done(err, null);
    }
});
