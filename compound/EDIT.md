# Kaoly · Compound edit

Create a new, editable 30-second vertical video in Compound. Import the original English flyer, build the camera moves on the still, then render the finished timeline. The English text and the burned-in French subtitles must both be readable when played silently on a phone.

## Inputs

- Artwork: `Kaoly-RAG-EN.png` in the handoff ZIP, or [the full-resolution PNG](https://raw.githubusercontent.com/gabe-maxxing/kaoly-crawl-rag/3c42d11ddcf367c438de38f9107d8e049da61907/site/assets/Kaoly-RAG-EN.png).
- Subtitles: `subtitles.fr.srt` alongside this brief. Place the nine cues at their supplied times, bottom-centre, with enough contrast over white. If entering captions by hand, use the same text and timing.

## Timeline

| Seconds | Camera and graphic | English overlay |
| --- | --- | --- |
| 0–2 | Fit the whole flyer on white. Hold the full frame, including the Kaoly mark and both branches. | Use the flyer's original title. |
| 2–5 | Push in on the top-left policy. Mark the fictional threshold of 70%. | Example rule: a fee applies below 70%. |
| 5–8 | Track the left arrow down to the passage embedding. Hold on the saved text and source. | Store the vector, passage and source. |
| 8–11 | Pan to the original question on the right. Hold on 50%. | What if I return the car at 50%? |
| 11–14 | Follow the right arrow down. | Encode the question in the same vector space. |
| 14–17 | Trace both arrows into retrieval. Ease in on the two nearby points. | Find passages with similar meaning. |
| 17–20 | Hold on “Recharge fee”. Keep “Lost keys” visible farther away. | The closest match is “Recharge fee.” |
| 20–23 | Follow the arrow to the prompt. Reveal “Question” and “§ 4.2 text” as the two inputs. | Give the model the question and the passage. |
| 23–26 | Follow the final arrow to the answer. Highlight the citation while the camera holds. | Yes. 50% is below 70%. Source: § 4.2. |
| 26–29 | Drift down to the index-reuse note. | Reuse the index for the next question. |
| 29–30 | Ease back to the exact opening composition for a clean loop. | Clear overlays. |

Keep the original white, black and orange palette. Draw each arrow highlight in its direction of travel. Reserve a stable lower band for French subtitles during the close-ups. The English overlay sits above it. Use the existing flyer as the art source and keep the zoom, text and subtitle tracks editable.

## Output

Export one silent H.264 MP4, 1080 × 1920, 30 fps, as `Kaoly-Compound-EN-FR.mp4`. Check the first and last frame, § 4.2 and all nine subtitle cues. Return that MP4 as the master for the GIF conversion.
