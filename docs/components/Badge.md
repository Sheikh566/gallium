Badge is a small matte status chip with a gallium bead for its dot.

The bead reflects the chip's own wash, so a rust badge has a rust-tinted rim. Tones are oxides: `patina` (success), `brass` (warning), `rust` (error), plus `neutral`.

## Props
- `tone`: `"neutral"` (default), `"patina"`, `"brass"`, `"rust"`.
- `children`: one or two words. The word carries the meaning, so colour is never the only signal.
- `ref` and other attributes go on the chip. `data-tone` repeats the tone.

## Use
- Status in lists, tables and headers. Not a button and not a count.
