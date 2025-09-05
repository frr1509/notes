import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../constants/jwtSecret.js";

export function auth(req, res, next) {
  const token = req.cookies.token;

  try {
    const jwtVerify = jwt.verify(token, JWT_SECRET);

    req.user = {
      email: jwtVerify.email,
    };

    next();
  } catch (e) {
    return res.redirect("/login");
  }
}
