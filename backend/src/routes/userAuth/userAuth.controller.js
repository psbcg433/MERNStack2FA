import User from "../../models/User.js";
import passport from "passport";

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
    // Placeholder for 2FA setup
    return res.status(501).json({ msg: "2FA setup not implemented yet" });
  }

  static async verify2fa(req, res) {
    // Placeholder for 2FA verification
    return res.status(501).json({ msg: "2FA verification not implemented yet" });
  }

  static async reset2fa(req, res) {
    // Placeholder for 2FA reset
    return res.status(501).json({ msg: "2FA reset not implemented yet" });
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