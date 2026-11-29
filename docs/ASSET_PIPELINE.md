# Asset pipeline
1. Extract character visual description and canonical appearance into a reference brief; record unspecified features as proposals.
2. Generate or commission concept; director approves silhouette, clothing and palette.
3. Make consistent directional sprites; start with four cardinal directions, extend to eight before final art. Do not mirror asymmetric clothing blindly.
4. Clean transparency, enforce pixel grid, align feet and normalize scale. Separate spell FX from body frames.
5. Produce idle, walk, run, attack, guard, dodge, cast, hit, defeat and interaction clips as needed. Prototype with idle/walk only; avoid demanding all frames before gameplay testing.
6. Pack PNG atlas + JSON metadata: frame rectangle, origin, direction, animation, frame duration, event markers and visual bounds. Physics hitboxes separate from sprite rectangles.
7. Preview loops, all directions, overlap, transparency, camera angle and attack telegraph timing in game. Reject inconsistent frames.
8. Store provenance, source prompt/reference, approval and license. Use temporary clearly labeled placeholders where needed.
Celestia image included as concept only; not verified for equal frames or true alpha, and not ready to slice automatically.
