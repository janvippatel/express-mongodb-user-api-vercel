const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const passport = require("passport");
const passportJWT = require("passport-jwt");
const mongoose = require("mongoose");
const userService = require("./user-service");

const app = express();
const HTTP_PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());
app.use(passport.initialize());

// JWT config
const ExtractJwt = passportJWT.ExtractJwt;
const JwtStrategy = passportJWT.Strategy;

const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET,
};

// Passport strategy for protected routes
passport.use(
  new JwtStrategy(jwtOptions, (jwt_payload, done) => {
    return done(null, jwt_payload);
  })
);


// app.get("/", (req, res) => {
//   res.json({ status: "User API is working." });
// });

// Register
app.post("/api/user/register", (req, res) => {
  userService
    .registerUser(req.body)
    .then(() => res.json({ message: "user registered" }))
    .catch((err) => res.status(422).json({ message: err }));
});

// Login + JWT
app.post("/api/user/login", (req, res) => {
  userService
    .checkUser(req.body)
    .then((user) => {
      const payload = {
        _id: user._id,
        userName: user.userName,
      };
      const token = jwt.sign(payload, process.env.JWT_SECRET);
      res.json({ message: "login successful", token });
    })
    .catch((err) => res.status(422).json({ message: err }));
});

//  GET favourites (protected)
app.get(
  "/api/user/favourites",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    userService
      .getFavourites(req.user._id)
      .then((data) => res.json(data))
      .catch((err) => res.status(500).json({ message: err }));
  }
);

//  PUT favourite
app.put(
  "/api/user/favourites/:id",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    userService
      .addFavourite(req.user._id, req.params.id)
      .then(() => res.json({ message: "favourite added" }))
      .catch((err) => res.status(500).json({ message: err }));
  }
);


app.delete(
  "/api/user/favourites/:id",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    userService
      .removeFavourite(req.user._id, req.params.id)
      .then(() => res.json({ message: "favourite removed" }))
      .catch((err) => res.status(500).json({ message: err }));
  }
);

app.get(
  "/api/user/history",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    userService
      .getHistory(req.user._id)
      .then((data) => res.json(data))
      .catch((err) => res.status(500).json({ message: err }));
  }
);

app.put(
  "/api/user/history/:id",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    userService
      .addHistory(req.user._id, req.params.id)
      .then(() => res.json({ message: "history added" }))
      .catch((err) => res.status(500).json({ message: err }));
  }
);

app.delete(
  "/api/user/history/:id",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    userService
      .removeHistory(req.user._id, req.params.id)
      .then(() => res.json({ message: "history removed" }))
      .catch((err) => res.status(500).json({ message: err }));
  }
);





userService
  .connect()
  .then(() => {
    app.listen(HTTP_PORT, () => {
      console.log(`✅ User API running at http://localhost:${HTTP_PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to DB:", err);
  });
