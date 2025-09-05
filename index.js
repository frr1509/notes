import "dotenv/config";
import express from "express";
import {
  addNote,
  getNotes,
  removeNote,
  editeNote as editNote,
} from "./node.controller.js";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import chalk from "chalk";
import { addUser, userLogin } from "./user.controller.js";
import { auth } from "./middleware/auth.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const port = 4000;

const app = express();

app.set("view engine", "ejs");
app.set("views", "pages");

app.use(express.static(path.resolve(__dirname, "public")));
app.use(express.json());
app.use(cookieParser());
app.use(
  express.urlencoded({
    extended: true,
  })
);

app.get("/register", async (req, res) => {
  res.render("register", {
    title: "Express App",
    error: undefined,
  });
});

app.post("/register", async (req, res) => {
  try {
    await addUser(req.body.email, req.body.password);

    res.redirect("/login");
  } catch (e) {
    if (e.code === 11000) {
      res.render("register", {
        title: "Express App",
        error: "User with this email already exists",
      });

      return;
    }

    res.render("register", {
      title: "Express App",
      error: e.message,
    });
  }
});

app.get("/login", async (req, res) => {
  res.render("login", {
    title: "Express App",
    error: undefined,
  });
});

app.post("/login", async (req, res) => {
  try {
    const token = await userLogin(req.body.email, req.body.password);

    res.cookie("token", token, { httpOnly: true });

    res.redirect("/");
  } catch (e) {
    console.log(e.message);
    res.render("login", {
      title: "Express App",
      error: e.message,
    });
  }
});

app.get("/logout", async (req, res) => {
  res.cookie("token", "", { httpOnly: true });

  res.redirect("/login");
});

app.use(auth);

app.get("/", async (req, res) => {
  res.render("index", {
    title: "Express App",
    notes: await getNotes(),
    user: req.user.email,
    created: false,
    error: false,
  });
});

app.delete("/:id", async (req, res) => {
  try {
    await removeNote(req.params.id, req.user.email);

    res.render("index", {
      title: "Express App",
      notes: await getNotes(),
      user: req.user.email,
      created: false,
      error: false,
    });
  } catch (e) {
    console.error(chalk.red("Error deleting note:", e));

    res.status(500).render("index", {
      title: "Express App",
      notes: await getNotes(),
      user: req.user.email,
      created: false,
      error: e.message,
    });
  }
});

app.put("/:id", async (req, res) => {
  try {
    await editNote(req.params.id, req.body.title, req.user.email);

    res.render("index", {
      title: "Express App",
      notes: await getNotes(),
      user: req.user.email,
      created: false,
      error: false,
    });
  } catch (e) {
    console.error(chalk.red("Error editing note:", e));

    res.status(500).render("index", {
      title: "Express App",
      notes: await getNotes(),
      user: req.user.email,
      created: false,
      error: e.message,
    });
  }
});

app.post("/", async (req, res) => {
  try {
    await addNote(req.body.title, req.user.email);

    res.render("index", {
      title: "Express App",
      notes: await getNotes(),
      user: req.user.email,
      created: true,
      error: false,
    });
  } catch (e) {
    console.error(chalk.red("Error adding note:", e));

    res.status(500).render("index", {
      title: "Express App",
      notes: await getNotes(),
      user: req.user.email,
      created: false,
      error: "Note title is required",
    });
  }
});

mongoose.connect(process.env.MONGO_CONNECTION_STRING).then(() => {
  app.listen(port);
  console.log(chalk.greenBright(`Server is running on port ${port}`));
});
