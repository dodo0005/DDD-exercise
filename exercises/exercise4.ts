import { logError } from "./logger.js"

//============================================================================
// EXERCISE 4: Business Rule Violation - Table Capacity
//
// ANTI-PATTERN: Using a plain data structure (anemic type) with no
// invariant enforcement. Nothing prevents currentGuests > capacity or
// negative guest counts. The type is just a bag of numbers.
//
// DDD FIX: Use an Entity with enforced invariants.
// Unlike Value Objects (which are defined by their value), an Entity has
// a unique identity (tableNumber) and a lifecycle. Invariants (business
// rules that must ALWAYS be true) are enforced in the constructor and
// in every method that mutates state.
//
// HINT - Entity with private constructor:
//   class Table {
//       private constructor(
//           public readonly tableNumber: number,
//           public readonly capacity: number,
//           private _currentGuests: number,
//       ) {}
//
//       static create(tableNumber: number, capacity: number): Table {
//           if (capacity <= 0) throw new Error("Capacity must be positive")
//           return new Table(tableNumber, capacity, 0)
//       }
//
//       get currentGuests(): number { return this._currentGuests }
//
//       seatGuests(count: number): void {
//           if (count <= 0) throw new Error("Guest count must be positive")
//           if (this._currentGuests + count > this.capacity)
//               throw new Error("Exceeds table capacity")
//           this._currentGuests += count
//       }
//   }
//
// KEY INSIGHT: The invariant (guests <= capacity) is enforced by the Entity
// itself. External code cannot put the Entity into an invalid state because
// there is no public way to set _currentGuests directly.
// ============================================================================

class Table {
	public readonly tableNumber: number
	public readonly capacity: number
	private _currentGuests: number

	private constructor(
		tableNumber: number,
		capacity: number,
		currentGuests: number,
	) {
		this.tableNumber = tableNumber
		this.capacity = capacity
		this._currentGuests = currentGuests
	}

	// Factory method enforces creation invariants
	static create(tableNumber: number, capacity: number): Table {
		if (!Number.isInteger(tableNumber) || tableNumber <= 0) {
			throw new Error("Table number must be a positive integer")
		}

		if (!Number.isInteger(capacity) || capacity <= 0) {
			throw new Error("Capacity must be a positive integer")
		}

		return new Table(tableNumber, capacity, 0)
	}

	// Public read-only access
	get currentGuests(): number {
		return this._currentGuests
	}

	// Controlled mutation enforcing invariants
	seatGuests(count: number): void {
		if (!Number.isInteger(count) || count <= 0) {
			throw new Error("Guest count must be a positive integer")
		}

		if (this._currentGuests + count > this.capacity) {
			throw new Error("Cannot exceed table capacity")
		}

		this._currentGuests += count
	}

	// Optional: remove guests safely
	removeGuests(count: number): void {
		if (!Number.isInteger(count) || count <= 0) {
			throw new Error("Guest count must be positive")
		}

		if (this._currentGuests - count < 0) {
			throw new Error("Guest count cannot be negative")
		}

		this._currentGuests -= count
	}
}

export function exercise4_BusinessRuleViolation() {

	// TODO: Replace the plain type with an Entity class that enforces
	// capacity constraints. The constructor/factory should reject invalid
	// states, and mutation should go through guarded methods (seatGuests).

	const table = Table.create(1, 4) 
	table.seatGuests(3)

	logError(4, "Table state is valid and protected by Entity", {
		tableNumber: table.tableNumber,
		capacity: table.capacity,
		currentGuests: table.currentGuests,
	})
}
