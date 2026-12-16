// Shared copy. Each paragraph is a separate entry. Short versions appear in the compact designs.
export const sections = {
  about: {
    title: "About me",
    short:
      "I'm a software engineer and engineering leader based in Seattle.",
    paragraphs: [
      "I'm Tyler, a software engineer and engineering leader based in Seattle. I grew up in Alaska, studied psychology, and now I build software for a living.",
      "I've always enjoyed figuring out how things work, how people think, and whether an idea that sounds a little ridiculous might actually be possible.",
    ],
  },
  work: {
    title: "What I do",
    short:
      "At IQVIA, I lead a team building UI component libraries used by over 100 production applications. I still write code with React and MUI, and I help other people write better code.",
    paragraphs: [
      "I'm an Associate Director of Software Engineering at IQVIA, where I lead a team building UI component libraries used by over 100 production applications.",
      "I still write code. I also get to help other people write better code. And together, that code is used by thousands of developers across the company.",
    ],
  },
  story: {
    title: "How I got here",
    paragraphs: [
      "I played computer games growing up. I took a few computer classes in high school, but it wasn't until a programming class in college that something clicked.",
      "There's something incredibly satisfying about getting a computer to do exactly what you want it to do.",
      "I graduated with a degree in psychology and five minors. I enjoy learning, and I enjoy finding shortcuts. Digging into the course catalog and figuring out how to squeeze the most minors out of my degree was a lot of fun.",
    ],
  },
  beliefs: {
    title: "Things I believe",
    paragraphs: [
      "<strong>Quality compounds.</strong><br>When a lot of production applications depend on your code, a small bug can become a very big problem. I'm comfortable being a little slower if it means getting things right.",
      "<strong>Code reviews deserve your attention.</strong><br>Read the code. Understand what changed. Think about what else could break. An approval should mean something.",
      "<strong>Make it easy to do good work.</strong><br>Give developers the tools, time, and autonomy they need. Then ask them what's getting in their way and do something about it.",
    ],
  },
  ride: {
    title: "Bike trip",
    short:
      "After college, I biked 7,400 miles across 48 states in 111 days. I had a bike, a rough idea of a route, and a healthy mix of grit and delusion.",
    paragraphs: [
      "<strong>7,400 miles. 48 states. 111 days.</strong>",
      "In 2014, I graduated from college and decided to spend the summer riding my bike through every state in the contiguous United States.",
      "I didn't have any experience with bicycle touring, but I had a bike, a rough idea of a route, and a healthy mix of grit and delusion.",
    ],
    link: '<a href="https://snakebiked.blogspot.com/">Read my cycling journal</a>',
  },
  life: {
    title: "Outside of work",
    paragraphs: [
      "I grew up in Alaska and still make it back every summer and winter to visit family.",
      "These days, owning a house keeps me pretty busy. I have apple, cherry, plum, and fig trees.",
    ],
  },
  building: {
    title: "What I'm building",
    paragraphs: [
      "I've always had more ideas for apps than time to build them. I'm working on changing that.",
      "I want to build small, interesting things, put them out into the world, and see what happens.",
      "This portfolio is one of those experiments.",
      `<a href="https://tpeek.github.io/elsewhere/"><strong>Elsewhere</strong></a> · <a href="https://github.com/tpeek/elsewhere" aria-label="Elsewhere source on GitHub">Source</a><br />I built a gallery of ambient animations, from drifting jellyfish to snow falling under a streetlamp. The idea is to turn an idle screen into something worth looking at.`,
      `<a href="https://tpeek.github.io/games/"><strong>Games</strong></a> · <a href="https://github.com/tpeek/games" aria-label="Games source on GitHub">Source</a><br />Grow a pixel garden, slip through walls, or erase a black box one click at a time. I keep each game in a single HTML file so you can save it and play offline.`,
    ],
  },
};
