import User from "../../models/User.js";
import passport from "../../config/passportconfig.js";
import speakeasy from 'speakeasy';
import qrCode from 'qrcode'
import jwt from 'jsonwebtoken'

class UserAuthController {
  static async registerUser(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ msg: "Username and password are required" });
      }

      const isRegistered = await User.register({ username, password });

      if (isRegistered) {
        return res.status(201).json({ msg: "User registered successfully" });
      } else {
        return res.status(500).json({ msg: "Some error occurred while registration" });
      }
    } catch (err) {
      return res.status(500).json({ msg: err.message });
    }
  }

  static loginUser(req, res, next) {
    passport.authenticate("local", { session: true }, (err, user, info) => {
      if (err) {
        return res.status(500).json({ msg: err.message });
      }
      if (!user) {
        return res.status(401).json({ msg: info.message || "Authentication failed" });
      }
      req.logIn(user, (err) => {
        if (err) {
          return res.status(500).json({ msg: err.message });
        }
        return res.status(200).json({
          msg: "Login successful",
          user: { username: user.username },
        });
      });
    })(req, res, next);
  }

  static getAuthStatus(req, res) {
    if (req.isAuthenticated()) {
      return res.status(200).json({
        isAuthenticated: true,
        user: { username: req.user.username },
      });
    }
    return res.status(200).json({ isAuthenticated: false });
  }

  static logoutUser(req, res) {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ msg: err.message });
      }
      req.session.destroy((err) => {
        if (err) {
          return res.status(500).json({ msg: "Failed to destroy session" });
        }
        res.clearCookie("connect.sid");
        return res.status(200).json({ msg: "Logout successful" });
      });
    });
  }

  static async setup2fa(req, res) {
    try {
      console.log("The User requesting is:", req.user)
      const user = req.user
      let secret = speakeasy.generateSecret()
      console.log('The secret generated is', secret)
      user.twoFactorSecret = secret.base32
      user.isMfaActive = true
      await user.save()
      const url = speakeasy.otpauthURL(
        {
          secret: secret.base32,
          label: user.username,
          issuer: 'madmonkeyproduction.com',
          encoding: 'base32'
        }
      )
      console.log(url)
      const qrcodeimage = await qrCode.toDataURL(url)
      res.status(200).json(
        {
          secret: secret.base32,
          qrCode: qrcodeimage
        }
      )
    }
    catch (err) {
      res.status(500).json(
        {
          error: "Error setting up 2FA",
          message: err.message
        }
      )
    }
  }

  static async verify2fa(req, res) {
    try {


      const { otp } = req.body;
      const user = req.user;

      if (!otp) {
        return res.status(400).json({ msg: "2FA token is required" });
      }

      if (!user.twoFactorSecret || !user.isMfaActive) {
        return res.status(400).json({ msg: "2FA is not set up for this user" });
      }

      const verified = speakeasy.totp.verify({
        secret: user.twoFactorSecret,
        encoding: "base32",
        token: otp,
        window: 1,
      });

      if (!verified) {
        return res.status(401).json({ msg: "Invalid 2FA token" });
      }


      // Generate JWT
      const jwtToken = jwt.sign(
        { username: user.username, id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
      );

      return res.status(200).json({
        msg: "2FA verification successful",
        token: jwtToken,
      });
    } catch (err) {
      return res.status(500).json({
        msg: "Error verifying 2FA",
        error: err.message,
      });
    }
  }

  static async reset2fa(req, res) {
    try {
      const user = req.user;
      req.twoFactorSecret = ''
      req.setup2fa = false
      await user.save()

      res.status(200).json({
        message: "2fa reset succcesful"
      })
    }
    catch (err) {
      res.status(500).json({
        message: "some issue occured",
        error: err
      }
      )
    }
  }
}

export const {
  registerUser,
  loginUser,
  getAuthStatus,
  logoutUser,
  setup2fa,
  verify2fa,
  reset2fa,
} = UserAuthController;