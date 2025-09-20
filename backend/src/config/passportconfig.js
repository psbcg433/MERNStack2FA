import passport from "passport";
import { Strategy as LocalStrategy } from 'passport-local'
import User from "../models/User.js";


passport.use(

    new LocalStrategy(
        {
            usernameField: "username",
            passwordField: "password",
        },
        async (username, password, done) => {
            try {
                const user = await User.findOne({ username })
                if (!user) return done(null, false, { message: "Incorrect username" })
                const isMatch = await user.comparePassword(password)
                if (!isMatch) return done(null, false, { message: "Incorrect password" })
                return done(null, user)
            }
            catch (err) {
                return done(err)
            }
        }
    )



)


passport.serializeUser((user, done) => {
    console.log("We are inside sereialize user")
    done(null, user._id)
})


passport.deserializeUser(async (id, done) => {
     console.log("We are inside desereialize user")
    try {
        const user = await User.findById(id).select("-password");
        done(null, user);
    } catch (err) {
        done(err);
    }
});


export default passport;