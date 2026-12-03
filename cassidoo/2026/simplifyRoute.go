// Cassidoo question of the week:
// November 29th, 2026
//
// Question:
// A hiking route is a list of "N", "S", "E", and "W" steps.
// Whenever two adjacent steps go in opposite directions,
// they cancel each other out. Repeatedly cancel such pairs
// until none remain, then return the simplified route in order.

package main

import "fmt"

func simplifyRoute(route []string) []string {
	opposite := map[string]string{
		"N": "S",
		"S": "N",
		"E": "W",
		"W": "E",
	}

	simplified := make([]string, 0, len(route))

	for _, step := range route {
		last := len(simplified) - 1

		if last >= 0 && simplified[last] == opposite[step] {
			simplified = simplified[:last]
		} else {
			simplified = append(simplified, step)
		}
	}

	return simplified
}

func main() {
	fmt.Println(simplifyRoute([]string{"N", "E", "W", "S", "W"}))      // [W]
	fmt.Println(simplifyRoute([]string{"N", "N", "S", "E", "W", "W"})) // [N W]
	fmt.Println(simplifyRoute([]string{"N", "E", "W", "S"}))           // []
	fmt.Println(simplifyRoute([]string{"N", "E", "S", "W"}))           // [N E S W]
}
