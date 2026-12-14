# Browser Inspection — 1202 SVM 마진 상한과 눈금 변환

- Probe summary (`probe.json`): `defect_count: 0`, `blocked_requests: []`
- Inspected screenshots:
  - `shots/1440-light-000.png` (PC 1440×900, Light, `bound` mode): 4 points, boundary/margin lines, pair segment, normal vector, tiles, invariants/target, and prediction card render cleanly with zero clipping.
  - `shots/1440-dark-008.png` (PC 1440×900, Dark, `rescale` mode): shaded margin band, boundary, dashed margin lines, scale badge, and fraction formula render with crisp contrast.
  - `shots/1440-dark-015.png` (PC 1440×900, Dark, `break_b` mode): equation chain, plot, tiles, and prediction card align cleanly without overflow.
  - `shots/375-light-000.png` (Mobile 375×812, Light, `bound` mode): tabs, plot, invariants, and target fit cleanly with no horizontal overflow.
- All four gates (`machine`, `math_audit`, `probe`, `browser`) passed.
