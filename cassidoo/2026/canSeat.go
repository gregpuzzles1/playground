// Cassidoo question of the week:
// November 23rd, 2026
//
// Question:
// You have two tables, a list of guests, and pairs of guests
// who can’t sit at the same table. Return true if you can
// seat everyone while respecting those pairs, or false otherwise.

package main

import "fmt"

func canSeat(guests []string, pairs [][2]string) bool {
	// Record who each guest must sit apart from.
	conflicts := make(map[string][]string)
	for _, pair := range pairs {
		a, b := pair[0], pair[1]
		conflicts[a] = append(conflicts[a], b)
		conflicts[b] = append(conflicts[b], a)
	}

	// A table number of 0 means the guest is still unseated.
	table := make(map[string]int)

	for _, guest := range guests {
		if table[guest] != 0 {
			continue
		}

		// Start with an unseated guest and follow their restrictions.
		table[guest] = 1
		queue := []string{guest}

		for len(queue) > 0 {
			current := queue[0]
			queue = queue[1:]

			otherTable := 3 - table[current] // Switch between 1 and 2.

			for _, neighbor := range conflicts[current] {
				if table[neighbor] == table[current] {
					return false
				}
				if table[neighbor] == 0 {
					table[neighbor] = otherTable
					queue = append(queue, neighbor)
				}
			}
		}
	}

	return true
}

func main() {
	guests := []string{"Ang", "Ben", "Cam"}

	fmt.Println(canSeat(guests, [][2]string{
		{"Ang", "Ben"},
		{"Ben", "Cam"},
	})) // true

	fmt.Println(canSeat(guests, [][2]string{
		{"Ang", "Ben"},
		{"Ben", "Cam"},
		{"Cam", "Ang"},
	})) // false

	fmt.Println(canSeat(guests, nil)) // true
}
