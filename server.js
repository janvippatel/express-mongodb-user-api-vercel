// const express = require('express');
// const app = express();
// const cors = require("cors");
// const dotenv = require("dotenv");
// dotenv.config();
// const userService = require("./user-service.js");

// const HTTP_PORT = process.env.PORT || 8080;

// app.use(express.json());
// app.use(cors());

// app.post("/api/user/register", (req, res) => {
//     userService.registerUser(req.body)
//     .then((msg) => {
//         res.json({ "message": msg });
//     }).catch((msg) => {
//         res.status(422).json({ "message": msg });
//     });
// });

// app.post("/api/user/login", (req, res) => {
//     userService.checkUser(req.body)
//     .then((user) => {
//         res.json({ "message": "login successful"});
//     }).catch(msg => {
//         res.status(422).json({ "message": msg });
//     });
// });

// app.get("/api/user/favourites", (req, res) => {
//     userService.getFavourites(req.user._id)
//     .then(data => {
//         res.json(data);
//     }).catch(msg => {
//         res.status(422).json({ error: msg });
//     })

// });

// app.put("/api/user/favourites/:id", (req, res) => {
//     userService.addFavourite(req.user._id, req.params.id)
//     .then(data => {
//         res.json(data)
//     }).catch(msg => {
//         res.status(422).json({ error: msg });
//     })
// });

// app.delete("/api/user/favourites/:id", (req, res) => {
//     userService.removeFavourite(req.user._id, req.params.id)
//     .then(data => {
//         res.json(data)
//     }).catch(msg => {
//         res.status(422).json({ error: msg });
//     })
// });

// app.get("/api/user/history", (req, res) => {
//     userService.getHistory(req.user._id)
//     .then(data => {
//         res.json(data);
//     }).catch(msg => {
//         res.status(422).json({ error: msg });
//     })

// });

// app.put("/api/user/history/:id", (req, res) => {
//     userService.addHistory(req.user._id, req.params.id)
//     .then(data => {
//         res.json(data)
//     }).catch(msg => {
//         res.status(422).json({ error: msg });
//     })
// });

// app.delete("/api/user/history/:id", (req, res) => {
//     userService.removeHistory(req.user._id, req.params.id)
//     .then(data => {
//         res.json(data)
//     }).catch(msg => {
//         res.status(422).json({ error: msg });
//     })
// });

// userService.connect()
// .then(() => {
//     app.listen(HTTP_PORT, () => { console.log("API listening on: " + HTTP_PORT) });
// })
// .catch((err) => {
//     console.log("unable to start the server: " + err);
//     process.exit();
// });



/////////////////////////////////////
const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");

const jwt = require("jsonwebtoken");
const passport = require("passport");
const passportJWT = require("passport-jwt");

const userService = require("./user-service.js");



const app = express();
const HTTP_PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());
app.use(passport.initialize());

const ExtractJwt = passportJWT.ExtractJwt;
const JwtStrategy = passportJWT.Strategy;

const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET,
};

passport.use(
  new JwtStrategy(jwtOptions, (jwt_payload, done) => {
    userService
      .getUserById(jwt_payload._id)
      .then((user) => {
        if (user) return done(null, user);
        else return done(null, false);
      })
      .catch((err) => done(err, false));
  })
);

app.post("/api/user/register", (req, res) => {
  userService
    .registerUser(req.body)
    .then(() => res.json({ message: "user registered" }))
    .catch((err) => res.status(422).json({ message: err }));
});

app.post("/api/user/login", (req, res) => {
  userService
    .checkUser(req.body)
    .then((user) => {
      const payload = {
        _id: user._id,
        userName: user.userName,
      };

      const token = jwt.sign(payload, process.env.JWT_SECRET);
      res.json({ message: "login successful", token: token });
    })
    .catch((err) => res.status(422).json({ message: err }));
});

// 🔐 Secure Routes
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
    app.listen(HTTP_PORT, () =>
      console.log(`API listening on: http://localhost:${HTTP_PORT}`)
    );
  })
  .catch((err) => console.log(err));
