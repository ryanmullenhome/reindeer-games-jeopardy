/**
 * Complete 25-Question Christmas Geometry Bank + 5 Hidden Reindeer Games Challenges
 * Includes clean plain-text official answers and accepted answer patterns for auto-checking student input.
 */
window.REINDEER_QUESTIONS = {
  categories: [
    {
      id: "geo",
      title: "Geometry Basics",
      icon: "📐",
      questions: [
        {
          id: "geo-100",
          points: 100,
          question: "An elf is cutting a triangular piece of wrapping paper. The three angles measure $(2x)^\\circ$, $(3x)^\\circ$, and $(4x)^\\circ$. Solve for $x$.",
          diagram: "geo-100",
          answer: "$x = 20$",
          plainAnswer: "x = 20",
          accepted: ["20", "x=20"],
          solution: "$2x + 3x + 4x = 180 \\Rightarrow 9x = 180 \\Rightarrow x = 20$."
        },
        {
          id: "geo-200",
          points: 200,
          question: "Santa's sleigh flies in a straight line from House $A$ to House $C$, stopping at House $B$ along the way ($B$ is between $A$ and $C$). If $AB = 3x + 4$, $BC = 2x - 1$, and $AC = 38$ miles, find $x$ and the length of $AB$.",
          diagram: "geo-200",
          answer: "$x = 7$, $AB = 25\\text{ miles}$",
          plainAnswer: "x = 7, AB = 25 miles",
          accepted: ["x=7,ab=25", "7,25", "x=7,25", "7and25", "x=7andab=25", "x=7,ab=25miles", "ab=25,x=7", "25,7"],
          solution: "$(3x + 4) + (2x - 1) = 38 \\Rightarrow 5x + 3 = 38 \\Rightarrow 5x = 35 \\Rightarrow x = 7$. Then $AB = 3(7) + 4 = 25$."
        },
        {
          id: "geo-300",
          points: 300,
          challenge: {
            id: "five-second",
            name: "Five Second Challenge",
            icon: "⏱️",
            tagline: "Blind Stopwatch Showdown!",
            rule: "Players try to stop the hidden timer as close to 5.00 seconds as possible. The clock disappears after 1.5 seconds — closest time wins!",
            hasStopwatch: true,
            defaultBonus: 300
          },
          question: "Two candy canes cross to form vertical angles. One angle measures $(5x - 12)^\\circ$ and the angle directly across from it measures $(3x + 28)^\\circ$. Find the measure of the angle.",
          diagram: "geo-300",
          answer: "$88^\\circ$ (with $x = 20$)",
          plainAnswer: "88° (x = 20)",
          accepted: ["88", "88°", "88deg", "88degrees", "x=20,88", "88,x=20", "88°(x=20)"],
          solution: "$5x - 12 = 3x + 28 \\Rightarrow 2x = 40 \\Rightarrow x = 20$. Angle $= 5(20) - 12 = 88^\\circ$."
        },
        {
          id: "geo-400",
          points: 400,
          question: "On the North Pole coordinate map, Santa's Workshop is at $(-4, 7)$ and the Reindeer Barn is at $(6, -3)$. Find the coordinates of the midpoint where the hot cocoa stand should be built.",
          diagram: null,
          answer: "$(1, 2)$",
          plainAnswer: "(1, 2)",
          accepted: ["(1,2)", "1,2"],
          solution: "$M = \\left(\\frac{-4 + 6}{2}, \\frac{7 + (-3)}{2}\\right) = \\left(\\frac{2}{2}, \\frac{4}{2}\\right) = (1, 2)$."
        },
        {
          id: "geo-500",
          points: 500,
          question: "Two parallel rows of Christmas lights are crossed by a diagonal garland (transversal). A pair of same-side interior angles measure $(4x + 15)^\\circ$ and $(2x + 45)^\\circ$. Solve for $x$ and find the measure of the larger angle.",
          diagram: "geo-500",
          answer: "$x = 20$; Larger angle $= 95^\\circ$",
          plainAnswer: "x = 20; Larger angle = 95°",
          accepted: ["x=20,95", "20,95", "x=20,95°", "x=20;95", "x=20;95°", "95", "95°", "95degrees"],
          solution: "$(4x + 15) + (2x + 45) = 180 \\Rightarrow 6x + 60 = 180 \\Rightarrow 6x = 120 \\Rightarrow x = 20$. Angles are $95^\\circ$ and $85^\\circ$."
        }
      ]
    },
    {
      id: "tri",
      title: "Properties of Triangles",
      icon: "🎄",
      questions: [
        {
          id: "tri-100",
          points: 100,
          question: "A triangular Christmas tree topper has two angles measuring $48^\\circ$ and $67^\\circ$. What is the measure of the third angle?",
          diagram: null,
          answer: "$65^\\circ$",
          plainAnswer: "65°",
          accepted: ["65", "65°", "65deg", "65degrees"],
          solution: "$180^\\circ - (48^\\circ + 67^\\circ) = 180^\\circ - 115^\\circ = 65^\\circ$."
        },
        {
          id: "tri-200",
          points: 200,
          question: "A triangular gingerbread roof has two remote interior angles of $52^\\circ$ and $73^\\circ$. Using the Exterior Angle Theorem, find the measure of the exterior angle at the third vertex.",
          diagram: "tri-200",
          answer: "$125^\\circ$",
          plainAnswer: "125°",
          accepted: ["125", "125°", "125deg", "125degrees"],
          solution: "Exterior angle $= 52^\\circ + 73^\\circ = 125^\\circ$."
        },
        {
          id: "tri-300",
          points: 300,
          question: "An isosceles Christmas tree ornament has a vertex angle of $40^\\circ$. What is the measure of each base angle?",
          diagram: "tri-300",
          answer: "$70^\\circ$",
          plainAnswer: "70°",
          accepted: ["70", "70°", "70deg", "70degrees"],
          solution: "$(180^\\circ - 40^\\circ) \\div 2 = 140^\\circ \\div 2 = 70^\\circ$."
        },
        {
          id: "tri-400",
          points: 400,
          challenge: {
            id: "chicken-flip",
            name: "Chicken Flip",
            icon: "🐔",
            tagline: "Suction-Cup Landing Showdown!",
            rule: "Players flip a rubber chicken and try to land it suction-cup down to earn points!",
            hasStopwatch: false,
            defaultBonus: 400
          },
          question: "On a triangular sleigh banner, the exterior angle measures $(9x + 10)^\\circ$, and the two remote interior angles measure $(4x + 5)^\\circ$ and $(3x + 25)^\\circ$. Solve for $x$ and find the measure of the exterior angle.",
          diagram: "tri-400",
          answer: "$x = 10$; Exterior angle $= 100^\\circ$",
          plainAnswer: "x = 10; Exterior angle = 100°",
          accepted: ["x=10,100", "10,100", "x=10,100°", "x=10;100", "x=10;100°", "100", "100°", "100degrees"],
          solution: "$9x + 10 = (4x + 5) + (3x + 25) \\Rightarrow 9x + 10 = 7x + 30 \\Rightarrow 2x = 20 \\Rightarrow x = 10$. Exterior angle $= 9(10) + 10 = 100^\\circ$."
        },
        {
          id: "tri-500",
          points: 500,
          question: "Buddy the Elf is building a triangular wooden sled frame. Two of the boards are $7\\text{ ft}$ and $12\\text{ ft}$ long. Write an inequality for the possible lengths ($x$) of the third board.",
          diagram: null,
          answer: "$5 < x < 19$ (between $5\\text{ ft}$ and $19\\text{ ft}$)",
          plainAnswer: "5 < x < 19",
          accepted: ["5<x<19", "19>x>5", "between5and19", "5to19"],
          solution: "By the Triangle Inequality Theorem: $12 - 7 < x < 12 + 7 \\Rightarrow 5 < x < 19$."
        }
      ]
    },
    {
      id: "cong",
      title: "Congruence",
      icon: "🎁",
      questions: [
        {
          id: "cong-100",
          points: 100,
          question: "Two triangular Christmas cookies have all three pairs of corresponding sides congruent. Which triangle congruence shortcut proves they are congruent?",
          diagram: null,
          answer: "SSS (Side-Side-Side)",
          plainAnswer: "SSS (Side-Side-Side)",
          accepted: ["sss", "side-side-side", "sidesideside"],
          solution: "Three pairs of congruent sides proves congruence by SSS."
        },
        {
          id: "cong-200",
          points: 200,
          challenge: {
            id: "basketball",
            name: "Basketball",
            icon: "🏀",
            tagline: "Classroom Hoop Showdown!",
            rule: "Classroom hoop showdown! Players take 3 shots (or face off head-to-head) to score bonus points!",
            hasStopwatch: false,
            defaultBonus: 200
          },
          question: "Two triangular gift tags share a common side $\\overline{BD}$. You are given $\\overline{AB} \\cong \\overline{CB}$ and $\\angle ABD \\cong \\angle CBD$. Which congruence theorem proves $\\triangle ABD \\cong \\triangle CBD$?",
          diagram: "cong-200",
          answer: "SAS (Side-Angle-Side)",
          plainAnswer: "SAS (Side-Angle-Side)",
          accepted: ["sas", "side-angle-side", "sideangleside"],
          solution: "$\\overline{AB} \\cong \\overline{CB}$ (S), $\\angle ABD \\cong \\angle CBD$ (A), and $\\overline{BD} \\cong \\overline{BD}$ by the Reflexive Property (S)."
        },
        {
          id: "cong-300",
          points: 300,
          question: "Two right-triangular roof trusses on Santa's workshop have congruent hypotenuses and one pair of congruent legs. Which congruence theorem proves the trusses are congruent?",
          diagram: null,
          answer: "HL (Hypotenuse-Leg)",
          plainAnswer: "HL (Hypotenuse-Leg)",
          accepted: ["hl", "hypotenuse-leg", "hypotenuseleg"],
          solution: "Right triangles with congruent hypotenuses and one pair of congruent legs are congruent by HL."
        },
        {
          id: "cong-400",
          points: 400,
          question: "Two elf pennants ($\\triangle EFX$ and $\\triangle STX$) meet at point $X$ to form a bowtie. Given $\\angle E \\cong \\angle S$ and $\\overline{EX} \\cong \\overline{SX}$, which congruence theorem proves $\\triangle EFX \\cong \\triangle STX$, and what hidden angle relationship do you use?",
          diagram: "cong-400",
          answer: "ASA (Angle-Side-Angle), using Vertical Angles ($\\angle EXF \\cong \\angle SXT$)",
          plainAnswer: "ASA, Vertical Angles",
          accepted: ["asa,verticalangles", "asaandverticalangles", "asaverticalangles", "asa;verticalangles", "asa,vertical", "asa"],
          solution: "$\\angle E \\cong \\angle S$ (A), $\\overline{EX} \\cong \\overline{SX}$ (S), and $\\angle EXF \\cong \\angle SXT$ by Vertical Angles (A)."
        },
        {
          id: "cong-500",
          points: 500,
          question: "Two congruent elf flags satisfy $\\triangle ELF \\cong \\triangle STA$. If $EL = 4x - 7$, $ST = 2x + 11$, and $LF = 3x + 2$, find $x$ and the length of $TA$.",
          diagram: null,
          answer: "$x = 9$, $TA = 29$",
          plainAnswer: "x = 9, TA = 29",
          accepted: ["x=9,ta=29", "9,29", "x=9,29", "9and29", "x=9andta=29", "ta=29,x=9"],
          solution: "Since $EL = ST$, $4x - 7 = 2x + 11 \\Rightarrow 2x = 18 \\Rightarrow x = 9$. By CPCTC, $TA = LF = 3(9) + 2 = 29$."
        }
      ]
    },
    {
      id: "sim",
      title: "Similarity",
      icon: "⛄",
      questions: [
        {
          id: "sim-100",
          points: 100,
          question: "A small toy model of Santa's sleigh is similar to the real sleigh with a scale factor of $1:5$. If the model is $3\\text{ ft}$ long, how long is the real sleigh?",
          diagram: null,
          answer: "$15\\text{ ft}$",
          plainAnswer: "15 ft",
          accepted: ["15", "15ft", "15feet"],
          solution: "$3 \\times 5 = 15\\text{ ft}$."
        },
        {
          id: "sim-200",
          points: 200,
          question: "Two similar triangular Christmas trees have corresponding bases of $4\\text{ ft}$ and $10\\text{ ft}$. If the smaller tree is $6\\text{ ft}$ tall, how tall is the larger tree?",
          diagram: "sim-200",
          answer: "$15\\text{ ft}$",
          plainAnswer: "15 ft",
          accepted: ["15", "15ft", "15feet", "h=15", "h=15ft"],
          solution: "$\\frac{4}{10} = \\frac{6}{h} \\Rightarrow 4h = 60 \\Rightarrow h = 15\\text{ ft}$."
        },
        {
          id: "sim-300",
          points: 300,
          challenge: {
            id: "snake-game",
            name: "The Snake Game",
            icon: "🐍",
            tagline: "Remote-Control Snake Feast!",
            rule: "Players control remote-control snakes — whoever eats the most snake food wins!",
            hasStopwatch: false,
            defaultBonus: 300
          },
          question: "Two similar triangular ornaments have corresponding sides of $8$ and $12$. Another pair of corresponding sides measures $x + 2$ (on the smaller ornament) and $2x - 1$ (on the larger ornament). Solve for $x$.",
          diagram: null,
          answer: "$x = 8$",
          plainAnswer: "x = 8",
          accepted: ["8", "x=8"],
          solution: "$\\frac{8}{12} = \\frac{x + 2}{2x - 1} \\Rightarrow \\frac{2}{3} = \\frac{x + 2}{2x - 1} \\Rightarrow 2(2x - 1) = 3(x + 2) \\Rightarrow 4x - 2 = 3x + 6 \\Rightarrow x = 8$."
        },
        {
          id: "sim-400",
          points: 400,
          question: "A $6\\text{-foot}$ tall snowman casts a $4\\text{-foot}$ shadow at the same time a giant Christmas tree casts a $22\\text{-foot}$ shadow. How tall is the Christmas tree?",
          diagram: "sim-400",
          answer: "$33\\text{ ft}$",
          plainAnswer: "33 ft",
          accepted: ["33", "33ft", "33feet", "h=33", "h=33ft"],
          solution: "$\\frac{6}{4} = \\frac{h}{22} \\Rightarrow 4h = 132 \\Rightarrow h = 33\\text{ ft}$."
        },
        {
          id: "sim-500",
          points: 500,
          question: "On a North Pole ski slope modeled by $\\triangle ABC$, a horizontal snow fence $\\overline{DE}$ is parallel to the base $\\overline{BC}$ (forming overlapping similar triangles $\\triangle ADE \\sim \\triangle ABC$). If $AD = 6$, $DB = 4$, and $DE = 9$, find the length of the base $BC$.",
          diagram: "sim-500",
          answer: "$BC = 15$",
          plainAnswer: "BC = 15",
          accepted: ["15", "bc=15"],
          solution: "Full side $AB = AD + DB = 6 + 4 = 10$. Set up the proportion: $\\frac{6}{10} = \\frac{9}{BC} \\Rightarrow 6 \\cdot BC = 90 \\Rightarrow BC = 15$."
        }
      ]
    },
    {
      id: "rad",
      title: "Radicals",
      icon: "✨",
      questions: [
        {
          id: "rad-100",
          points: 100,
          question: "An elf measures the diagonal of a gift box as $\\sqrt{48}$ inches. Simplify $\\sqrt{48}$ completely.",
          diagram: null,
          answer: "$4\\sqrt{3}\\text{ inches}$",
          plainAnswer: "4√3 inches",
          accepted: ["4√3", "4sqrt(3)", "4sqrt3", "4√3inches", "4√3in", "4sqrt(3)inches"],
          solution: "$\\sqrt{48} = \\sqrt{16 \\cdot 3} = 4\\sqrt{3}$."
        },
        {
          id: "rad-200",
          points: 200,
          question: "Simplify the length of a strand of Christmas tinsel measuring $3\\sqrt{50}$ feet.",
          diagram: null,
          answer: "$15\\sqrt{2}\\text{ feet}$",
          plainAnswer: "15√2 feet",
          accepted: ["15√2", "15sqrt(2)", "15sqrt2", "15√2feet", "15√2ft", "15sqrt(2)ft"],
          solution: "$3\\sqrt{50} = 3\\sqrt{25 \\cdot 2} = 3 \\cdot 5\\sqrt{2} = 15\\sqrt{2}$."
        },
        {
          id: "rad-300",
          points: 300,
          question: "Find the area of a rectangular gingerbread pan with dimensions $2\\sqrt{6}$ by $3\\sqrt{10}$. Multiply and simplify completely.",
          diagram: null,
          answer: "$12\\sqrt{15}$",
          plainAnswer: "12√15",
          accepted: ["12√15", "12sqrt(15)", "12sqrt15"],
          solution: "$(2\\sqrt{6})(3\\sqrt{10}) = 6\\sqrt{60} = 6\\sqrt{4 \\cdot 15} = 12\\sqrt{15}$."
        },
        {
          id: "rad-400",
          points: 400,
          challenge: {
            id: "radio-roulette",
            name: "Radio Roulette Trivia",
            icon: "📻",
            tagline: "Holiday Music Buzzer Blitz!",
            rule: "Teacher plays a song clip; teams ring in on buzzers to name the song and artist!",
            hasStopwatch: false,
            defaultBonus: 400
          },
          question: "Multiply and simplify completely: $(4\\sqrt{3})(2\\sqrt{15})$.",
          diagram: null,
          answer: "$24\\sqrt{5}$",
          plainAnswer: "24√5",
          accepted: ["24√5", "24sqrt(5)", "24sqrt5"],
          solution: "$(4\\sqrt{3})(2\\sqrt{15}) = 8\\sqrt{45} = 8\\sqrt{9 \\cdot 5} = 24\\sqrt{5}$."
        },
        {
          id: "rad-500",
          points: 500,
          question: "Santa needs to divide a ribbon of length $\\frac{12}{\\sqrt{6}}$ feet. Rationalize the denominator and simplify completely.",
          diagram: null,
          answer: "$2\\sqrt{6}\\text{ feet}$",
          plainAnswer: "2√6 feet",
          accepted: ["2√6", "2sqrt(6)", "2sqrt6", "2√6feet", "2√6ft", "2sqrt(6)ft"],
          solution: "$\\frac{12}{\\sqrt{6}} \\cdot \\frac{\\sqrt{6}}{\\sqrt{6}} = \\frac{12\\sqrt{6}}{6} = 2\\sqrt{6}$."
        }
      ]
    }
  ],

  /** Helper lookup map by question ID */
  getById: function (id) {
    for (const cat of this.categories) {
      for (const q of cat.questions) {
        if (q.id === id) {
          return { category: cat, question: q };
        }
      }
    }
    return null;
  },

  /** Normalize a student's typed answer for forgiving math comparison */
  normalizeAnswer: function (raw) {
    return String(raw || "")
      .toLowerCase()
      .replace(/−|–|—/g, "-")
      .replace(/square\s*root\s*of\s*/g, "√")
      .replace(/sqrt\s*\(([^)]+)\)/g, "√$1")
      .replace(/sqrt\s*(\d+)/g, "√$1")
      .replace(/degrees?/g, "°")
      .replace(/\s+/g, "")
      .trim();
  },

  /** Auto-check student answer against accepted forms (teacher can always override) */
  checkAnswer: function (questionId, studentAnswer) {
    const found = this.getById(questionId);
    if (!found || !studentAnswer || !String(studentAnswer).trim()) return false;
    const norm = this.normalizeAnswer(studentAnswer);
    const accepted = (found.question.accepted || []).map((a) => this.normalizeAnswer(a));
    if (accepted.includes(norm)) return true;

    // Also try stripping trailing units/degree symbol if exact match failed
    const stripped = norm.replace(/(°|ft|feet|in|inches|miles)$/, "");
    if (stripped && accepted.includes(stripped)) return true;

    return false;
  }
};
