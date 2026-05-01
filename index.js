const express = require("express");
const session = require("express-session");
const cookieParser = require("cookie-parser");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(session({
    secret: "secretKey",
    resave: false,
    saveUninitialized: true
}));

app.get("/", (req, res) => {
    if (!req.session.user && req.cookies.user) {
        return res.send(`Welcome back, last time you logged in as ${req.cookies.user}`);
    }
    res.send("Welcome to Online Course Platform");
});

app.post("/login", (req, res) => {
    const { username, role } = req.body;

    req.session.user = { username, role };
    res.cookie("user", username);

    res.send("Login successful");
});

function isLoggedIn(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        res.send("Please login first");
    }
}

function isInstructor(req, res, next) {
    if (req.session.user.role === "instructor") {
        next();
    } else {
        res.send("Access denied");
    }
}


app.get("/courses", isLoggedIn, (req, res) => {
    res.send("You can view courses");
});

app.get("/create-course", isLoggedIn, isInstructor, (req, res) => {
    res.send("Course created successfully");
});

app.get("/profile", isLoggedIn, (req, res) => {
    const { username, role } = req.session.user;
    res.send(`Username: ${username}, Role: ${role}`);
});


app.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.clearCookie("connect.sid"); 
        
        res.send("Logged out successfully");
    });
});


app.listen(6200, () => {
    console.log("Server running on http://localhost:6200");
});