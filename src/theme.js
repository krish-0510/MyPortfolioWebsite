// The page is played in black and white, like the game. It starts light, goes dark for the
// projects, comes back, and is dark again when it is the visitor's move. White wins, so checkmate
// turns the page white. The only colour is in the screenshots of the projects.
// Page and 3D board read the same values and change at the same line on the screen.
//
//   ground, ink    background and text
//   board          the light squares. The dark ones are the ground
//   white, black   the two armies
//   sun, sky       the lamp, and the light that comes from everywhere else
//   satin, gloss   how much of the studio shows in the white and in the black pieces
//   shade          strength of the shadows
//   glow           a pool of light on the table
//   polish         how much the table mirrors what stands on it

const light = {
  ground: '#ebebeb', ink: '#0a0a0a', board: '#f7f7f7', white: '#ffffff', black: '#080808',
  sun: 2.5, sky: 0.3, satin: 0.22, gloss: 0.6, shade: 0.34, glow: 0, polish: 0,
}
const dark = {
  ground: '#0a0a0a', ink: '#ffffff', board: '#1b1b1b', white: '#ffffff', black: '#0c0c0c',
  sun: 2.2, sky: 0.15, satin: 0.2, gloss: 1.1, shade: 0.75, glow: 0.07, polish: 1,
}

export const themes = {
  // One white piece on an empty table, in softer light.
  hero: { ...light, sun: 2.1, sky: 0.7, satin: 0.55 },
  about: light, work: light, tour: light,
  getsubmate: dark, projectly: dark, tools: dark,
  results: light, skills: light, education: light, music: light,
  contact: dark, win: light,
}

// The numbers and letters printed along the board.
export const labelFont = size => `500 ${size}px "Mona Sans Variable"`
export const nameFont = '500 40px "Mona Sans Wide"'
