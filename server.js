const express = require("express");
const cors = require("cors");
const ytdl = require("@distube/ytdl-core");
const path = require("path");
const app = express();

app.use(cors());
app.use(express.static("public"));

// These headers enable the Media Cutter to work securely in the browser
app.use((req, res, next) => {
  res.header("Cross-Origin-Opener-Policy", "same-origin");
  res.header("Cross-Origin-Embedder-Policy", "require-corp");
  next();
});

// Download Route
app.get("/download", async (req, res) => {
  try {
    const url = req.query.url;
    const format = req.query.format;
    if (!ytdl.validateURL(url)) return res.send("Invalid URL");

    const info = await ytdl.getInfo(url);
    const title = info.videoDetails.title.replace(/[^\w\s]/gi, ""); // Remove special chars

    res.header(
      "Content-Disposition",
      `attachment; filename="${title}.${format}"`
    );

    // Choose format
    const options =
      format === "mp3"
        ? { quality: "highestaudio", filter: "audioonly" }
        : { quality: "18", filter: "audioandvideo" }; // Quality 18 is approx 360p (stable)

    ytdl(url, options).pipe(res);
  } catch (err) {
    res.status(500).send("Error: " + err.message);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
