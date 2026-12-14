// Cassidoo question of the week:
// December 7th, 2026
//
// Question:
// A single-digit seven-segment display counts down by one
// each second and stops at 0. Some segments may be permanently
// dark. Given the lit segments recorded at each tick as
// alphabetized letters, return every possible starting digit,
// in ascending order, that fits the full sequence with one
// consistent set of broken segments.

function possibleStarts(ticks) {
    // Working segments for each digit (0-9)
    const digits = [
        "abcdef",  // 0
        "bc",      // 1
        "abdeg",   // 2
        "abcdg",   // 3
        "bcfg",    // 4
        "acdfg",   // 5
        "acdefg",  // 6
        "abc",     // 7
        "abcdefg", // 8
        "abcdfg"   // 9
    ];

    const starts = [];

    // Any segment that lights up must be working
    const working = new Set(ticks.join(""));

    // Try every possible starting digit
    for (let start = ticks.length - 1; start <= 9; start++) {

        // Check each tick in the countdown
        const fits = ticks.every((tick, i) => {
            const digit = digits[start - i];

            // Remove broken segments
            const visible = [...digit]
                .filter(segment => working.has(segment))
                .join("");

            return visible === tick;
        });

        // Save the starting digit if all ticks match
        if (fits) {
            starts.push(start);
        }
    }

    return starts;
}

// Example 1: Segment g is broken
console.log(possibleStarts(["acdf", "bcf", "abcd"]));
// [5]

// Example 2: Several possible starting digits
console.log(possibleStarts(["bc", "bc"]));
// [1, 4, 8, 9]

// Edge case 1: Only one tick recorded
// Could be 0 or 8 with segment g broken
console.log(possibleStarts(["abcdef"]));
// [0, 8]

// Edge case 2: Impossible countdown
// All segments work, so 8 must be followed by 7
console.log(possibleStarts(["abcdefg", "bc"]));
// []
