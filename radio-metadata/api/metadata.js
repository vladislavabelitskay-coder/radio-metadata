import icy from "icy";
import fetch from "node-fetch";

const stations = {
  avtoradio: "https://cast.avtoradio.kg/0/avtoradio",
  begimai: "https://cast.avtoradio.kg/0/begimai",
  maral: "https://cast.avtoradio.kg/0/maral",
  iskatel: "https://cast.avtoradio.kg/0/iskatel",
  record: "https://cast.avtoradio.kg/0/record",
  goldenhit: "https://cast.avtoradio.kg/0/goldenhit"
};

export default function handler(req, res) {
  const { station } = req.query;
  const url = stations[station];
  if (!url) return res.status(400).json({ error: "Unknown station" });

  try {
    icy.get(url, (stream) => {
      stream.on("metadata", async (metadata) => {
        const parsed = icy.parse(metadata);
        const title = parsed.StreamTitle || "Unknown";

        let cover = null;
        try {
          const search = await fetch(
            `https://itunes.apple.com/search?term=${encodeURIComponent(title)}&entity=song&limit=1`
          );
          const json = await search.json();
          if (json.results && json.results.length > 0) {
            cover = json.results[0].artworkUrl100.replace("100x100", "300x300");
          }
        } catch (err) {
          cover = null;
        }

        res.status(200).json({ title, cover });
        stream.destroy();
      });

      stream.on("error", (err) => {
        res.status(500).json({ error: err.message });
      });
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch metadata" });
  }
}
