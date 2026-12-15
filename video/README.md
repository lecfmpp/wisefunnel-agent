# The walkthrough video

The 66-second walkthrough in the main README is itself code: an HTML composition rendered to MP4 with [HyperFrames](https://hyperframes.heygen.com).

```sh
cd video
npm run dev       # preview and edit in the browser
npm run check     # lint, layout and contrast checks
npm run render    # writes an MP4 to renders/
```

Scenes live in `index.html`. It is a split screen: a Claude chat on the left, the WiseFunnel dashboard on the right. `assets/app/` holds real screenshots of the WiseFunnel app and of a Claude chat with the WiseFunnel connector, with business names blurred. Chat steps without a real screenshot are recreated in the same card format with sample businesses, and every panel is labelled real or recreated on screen. Sound credits: [CREDITS.md](CREDITS.md).
