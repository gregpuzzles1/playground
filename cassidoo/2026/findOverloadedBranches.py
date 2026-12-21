# Cassidoo question of the week:
# December 20th, 2026
#
# Question:
# A tree has branches with unique ids and a weight limit.
# Each one is attached to a parent branch and holding an
# ornament of a given weight. Return the ids of branches
# whose total load (as in, their own ornament plus all
# ornaments hanging below them) exceeds their limit,
# in the same order as the input.


def findOverloadedBranches(branches):

    # Create a dictionary to store each branch's children.
    children = {branch["id"]: [] for branch in branches}

    # Create a dictionary to store ornament weights.
    weights = {branch["id"]: branch["weight"] for branch in branches}

    # Connect each branch to its parent.
    for branch in branches:
        if branch["parent"] is not None:
            children[branch["parent"]].append(branch["id"])

    # Store calculated total weights to avoid repeated work.
    totalWeights = {}

    # Recursively calculate the total weight of each branch.
    def getTotalWeight(branchId):

        if branchId in totalWeights:
            return totalWeights[branchId]

        total = weights[branchId]

        for child in children[branchId]:
            total += getTotalWeight(child)

        totalWeights[branchId] = total

        return total

    # Find overloaded branches in their original input order.
    overloaded = []

    for branch in branches:
        if getTotalWeight(branch["id"]) > branch["limit"]:
            overloaded.append(branch["id"])

    return overloaded


# Test case 1: Original example
print(findOverloadedBranches([
    {"id": "trunk", "parent": None, "weight": 2, "limit": 10},
    {"id": "north", "parent": "trunk", "weight": 4, "limit": 5},
    {"id": "tip", "parent": "north", "weight": 3, "limit": 6},
    {"id": "south", "parent": "trunk", "weight": 5, "limit": 4},
]))
# Expected: ['trunk', 'north', 'south']


# Test case 2: Add east and west branches
print(findOverloadedBranches([
    {"id": "trunk", "parent": None, "weight": 2, "limit": 10},
    {"id": "north", "parent": "trunk", "weight": 4, "limit": 5},
    {"id": "tip", "parent": "north", "weight": 3, "limit": 6},
    {"id": "south", "parent": "trunk", "weight": 5, "limit": 4},
    {"id": "east", "parent": "trunk", "weight": 7, "limit": 6},
    {"id": "west", "parent": "trunk", "weight": 4, "limit": 4},
]))
# Expected: ['trunk', 'north', 'south', 'east']


# Test case 3: No overloaded branches
print(findOverloadedBranches([
    {"id": "trunk", "parent": None, "weight": 2, "limit": 10},
    {"id": "east", "parent": "trunk", "weight": 3, "limit": 5},
    {"id": "west", "parent": "trunk", "weight": 4, "limit": 6},
]))
# Expected: []


# Test case 4: Empty tree
print(findOverloadedBranches([]))
# Expected: []


# Test case 5: Single overloaded branch
print(findOverloadedBranches([
    {"id": "trunk", "parent": None, "weight": 12, "limit": 10},
]))
# Expected: ['trunk']
