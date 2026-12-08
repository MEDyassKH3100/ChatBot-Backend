const mongoose = require("mongoose");

if (process.env.NODE_ENV !== "test") {
  mongoose
    .connect("mongodb://localhost:27017/owner", {})
    .then(() => {
      console.log("MongoDB Connected");
    })
    .catch((err) => {
      console.error("MongoDB connection Error:", err);
    });
}

module.exports = mongoose;
