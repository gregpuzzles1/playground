# Cassidoo question of the week:
# December 27th, 2026
#
# Question:
# Mugs are stacked in a triangle: row r has r + 1 mugs,
# and each mug holds 1 cup. You pour cocoa into the single
# mug at the top, and any overflow from mug j splits evenly
# between mugs j and j + 1 in the row below. Given the cups
# poured, return how full the mug at row and position mug
# ends up, using 0-based indices.


def cocoaLevel(poured, row, mug):

    # Start with all the cocoa in the top mug.
    currentRow = [poured]

    # Work our way down to the requested row.
    for r in range(row):

        # Create the next row of empty mugs.
        nextRow = [0.0] * (r + 2)

        # Calculate the overflow from each mug.
        for j, amount in enumerate(currentRow):

            overflow = max(0, amount - 1) / 2

            # Split the overflow between the two mugs below.
            nextRow[j] += overflow
            nextRow[j + 1] += overflow

        # Move down to the next row.
        currentRow = nextRow

    # A mug can hold a maximum of 1 cup.
    return min(1, currentRow[mug])


# Test cases
print(cocoaLevel(1, 1, 1))  # 0.0
print(cocoaLevel(2, 1, 1))  # 0.5
print(cocoaLevel(4, 2, 1))  # 0.5
print(cocoaLevel(4, 2, 0))  # 0.25
