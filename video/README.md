# The walkthrough video

The two-minute walkthrough in the main README is itself code: an HTML composition rendered to MP4 with [HyperFrames](https://hyperframes.heygen.com).

```sh
cd video
npm run dev       # preview and edit in the browser
npm run check     # lint, layout and contrast checks
npm run render    # writes an MP4 to renders/
```

Scenes live in `index.html`. `assets/app/` holds real screenshots of the WiseFunnel app and of a Claude chat with the WiseFunnel connector, with business names blurred. The terminal scenes and the numbers in them are sample data and example prices, and are labelled that way on screen. Sound credits: [CREDITS.md](CREDITS.md).
